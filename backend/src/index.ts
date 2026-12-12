import type { Core } from '@strapi/strapi';
import cron from 'node-cron';
import { isSearchEnabled, registerSearchDocumentMiddleware, reindexAll, getReindexState } from './search/search-index';

async function setMissingBreederRoles(strapi: Core.Strapi) {
	const knex = strapi.db.connection;
	const hasTable = await knex.schema.hasTable('breeders');
	if (!hasTable) {
		return;
	}

	const hasColumn = await knex.schema.hasColumn('breeders', 'breeder_role');
	if (!hasColumn) {
		return;
	}

	const updatedRows = await knex('breeders')
		.whereNull('breeder_role')
		.update({
			breeder_role: 'B',
		});

	if (updatedRows > 0) {
		strapi.log.info(`[Bootstrap] Set missing breeder_role to B for ${updatedRows} breeders`);
	}
}

function queryRows(result: unknown): Array<Record<string, unknown>> {
	if (Array.isArray(result)) {
		if (result.length > 0 && Array.isArray(result[0])) {
			return result[0] as Array<Record<string, unknown>>;
		}
		return result as Array<Record<string, unknown>>;
	}
	if (result && typeof result === 'object' && 'rows' in result) {
		const rows = (result as { rows?: unknown }).rows;
		if (Array.isArray(rows)) {
			return rows as Array<Record<string, unknown>>;
		}
	}
	return [];
}

function isSqlIdentifier(value: string): boolean {
	return /^[A-Za-z_][A-Za-z0-9_]*$/.test(value);
}

/**
 * Breeder.cId ist die Personen-ID und darf je Rolle einmal vorkommen
 * (Züchter B und Deckrüdenbesitzer S). Der alte Unique-Index auf c_id
 * allein wird entfernt.
 */
async function allowBreederCIdPerRole(strapi: Core.Strapi) {
	const knex = strapi.db.connection;
	const hasTable = await knex.schema.hasTable('breeders');
	if (!hasTable) {
		return;
	}
	const hasCId = await knex.schema.hasColumn('breeders', 'c_id');
	const hasRole = await knex.schema.hasColumn('breeders', 'breeder_role');
	if (!hasCId || !hasRole) {
		return;
	}

	const client = String(knex.client.config.client ?? '');
	const indexName = 'breeders_c_id_breeder_role_unique';

	if (client.includes('pg') || client === 'postgres') {
		const constraints = queryRows(await knex.raw(`
			SELECT con.conname AS name
			FROM pg_constraint con
			JOIN pg_class rel ON rel.oid = con.conrelid
			JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
			JOIN pg_attribute att
				ON att.attrelid = rel.oid
				AND att.attnum = ANY (con.conkey)
			WHERE nsp.nspname = current_schema()
				AND rel.relname = 'breeders'
				AND con.contype = 'u'
				AND array_length(con.conkey, 1) = 1
				AND att.attname = 'c_id'
		`));
		for (const row of constraints) {
			const name = typeof row.name === 'string' ? row.name : '';
			if (!isSqlIdentifier(name)) {
				continue;
			}
			await knex.raw('ALTER TABLE ?? DROP CONSTRAINT IF EXISTS ??', ['breeders', name]);
			strapi.log.info(`[Bootstrap] Unique-Constraint ${name} auf breeders.c_id entfernt`);
		}
		const indexes = queryRows(await knex.raw(`
			SELECT ic.relname AS name
			FROM pg_index i
			JOIN pg_class ic ON ic.oid = i.indexrelid
			JOIN pg_class tc ON tc.oid = i.indrelid
			JOIN pg_namespace nsp ON nsp.oid = tc.relnamespace
			JOIN pg_attribute a
				ON a.attrelid = tc.oid
				AND a.attnum = ANY (i.indkey)
			LEFT JOIN pg_constraint con ON con.conindid = i.indexrelid
			WHERE nsp.nspname = current_schema()
				AND tc.relname = 'breeders'
				AND i.indisunique
				AND array_length(i.indkey, 1) = 1
				AND a.attname = 'c_id'
				AND con.oid IS NULL
		`));
		for (const row of indexes) {
			const name = typeof row.name === 'string' ? row.name : '';
			if (!isSqlIdentifier(name)) {
				continue;
			}
			await knex.raw('DROP INDEX IF EXISTS ??', [name]);
			strapi.log.info(`[Bootstrap] Unique-Index ${name} auf breeders.c_id entfernt`);
		}
		const existing = queryRows(await knex.raw(
			`SELECT 1 AS found
			FROM pg_indexes
			WHERE schemaname = current_schema()
				AND indexname = ?`,
			[indexName],
		));
		if (existing.length === 0) {
			await knex.schema.alterTable('breeders', (table) => {
				table.unique(['c_id', 'breeder_role'], { indexName });
			});
			strapi.log.info(`[Bootstrap] Unique-Index ${indexName} angelegt`);
		}
		return;
	}

	if (client.includes('mysql')) {
		const indexes = queryRows(await knex.raw(`
			SELECT INDEX_NAME AS name
			FROM information_schema.STATISTICS
			WHERE TABLE_SCHEMA = DATABASE()
				AND TABLE_NAME = 'breeders'
				AND NON_UNIQUE = 0
				AND INDEX_NAME <> 'PRIMARY'
			GROUP BY INDEX_NAME
			HAVING COUNT(*) = 1
				AND SUM(CASE WHEN COLUMN_NAME = 'c_id' THEN 1 ELSE 0 END) = 1
		`));
		for (const row of indexes) {
			const name = typeof row.name === 'string' ? row.name : '';
			if (!isSqlIdentifier(name)) {
				continue;
			}
			await knex.raw('ALTER TABLE ?? DROP INDEX ??', ['breeders', name]);
			strapi.log.info(`[Bootstrap] Unique-Index ${name} auf breeders.c_id entfernt`);
		}
		const existing = queryRows(await knex.raw(`
			SELECT INDEX_NAME AS name
			FROM information_schema.STATISTICS
			WHERE TABLE_SCHEMA = DATABASE()
				AND TABLE_NAME = 'breeders'
				AND INDEX_NAME = ?
			LIMIT 1
		`, [indexName]));
		if (existing.length === 0) {
			await knex.schema.alterTable('breeders', (table) => {
				table.unique(['c_id', 'breeder_role'], { indexName });
			});
			strapi.log.info(`[Bootstrap] Unique-Index ${indexName} angelegt`);
		}
		return;
	}

	if (client.includes('sqlite')) {
		const listed = queryRows(await knex.raw('PRAGMA index_list(breeders)'));
		for (const index of listed) {
			if (Number(index.unique) !== 1) {
				continue;
			}
			const name = typeof index.name === 'string' ? index.name : '';
			if (!isSqlIdentifier(name) || name.startsWith('sqlite_')) {
				continue;
			}
			const columns = queryRows(await knex.raw(`PRAGMA index_info('${name}')`));
			const onlyCId = columns.length === 1 && columns[0]?.name === 'c_id';
			if (!onlyCId) {
				continue;
			}
			await knex.raw('DROP INDEX IF EXISTS ??', [name]);
			strapi.log.info(`[Bootstrap] Unique-Index ${name} auf breeders.c_id entfernt`);
		}
		const existing = queryRows(await knex.raw(
			'SELECT name FROM sqlite_master WHERE type = ? AND name = ?',
			['index', indexName],
		));
		if (existing.length === 0) {
			await knex.schema.alterTable('breeders', (table) => {
				table.unique(['c_id', 'breeder_role'], { indexName });
			});
			strapi.log.info(`[Bootstrap] Unique-Index ${indexName} angelegt`);
		}
	}
}

export default {
	register({ strapi }: { strapi: Core.Strapi }) {
		strapi.documents.use(async (context, next) => {
			if (context.uid === 'plugin::users-permissions.user' && (context.action === 'create' || context.action === 'update')) {
				const data = (context.params as any).data;

				if (data) {
					const firstName = data.firstName?.trim() || '';
					const lastName = data.lastName?.trim() || '';
					const memberId = data.membershipNumber || '';
					if (firstName || lastName) {
						data.DisplayName = `${firstName} ${lastName}(${memberId})`.trim();
					}

					if (typeof data.zip === 'string' && data.zip.trim() !== '') {
						const geo = strapi.plugin('hzd-plugin')?.service('geolocation');
						if (geo) {
							const countryCode = data.countryCode || 'DE';
							const result = await geo.getGeoLocationByZip(data.zip, countryCode);
							if (result) {
								data.locationLat = result.lat;
								data.locationLng = result.lng;
							}
						}
					}
				}
			}

			if (
				context.uid === 'plugin::hzd-plugin.breeder'
				&& (context.action === 'create' || context.action === 'update')
			) {
				const data = (context.params as any).data;
				const address = data?.Address;
				if (address && typeof address === 'object' && !Array.isArray(address)) {
					const zip = typeof address.Zip === 'string' ? address.Zip.trim() : '';
					if (zip) {
						const geo = strapi.plugin('hzd-plugin')?.service('geolocation');
						if (geo) {
							const rawCountry = typeof address.CountryCode === 'string'
								? address.CountryCode
								: '';
							const countryCode = !rawCountry || rawCountry === 'D' ? 'DE' : rawCountry;
							const result = await geo.getGeoLocationByZip(zip, countryCode);
							if (result) {
								address.locationLat = result.lat;
								address.locationLng = result.lng;
							}
						}
					}
				}
			}

			return next();
		});
		strapi.log.info('[Document Middleware] Registered User data manipulation middleware');
		registerSearchDocumentMiddleware(strapi);
		(strapi as Core.Strapi & {
			hzdSearch?: {
				reindexAll: typeof reindexAll
				getReindexState: typeof getReindexState
				isSearchEnabled: typeof isSearchEnabled
			}
		}).hzdSearch = {
			reindexAll,
			getReindexState,
			isSearchEnabled,
		};
		strapi.log.info('[Search] Document-Hooks für Page, NewsArticle, Dog und Breeder registriert');
	},

	async bootstrap({ strapi }: { strapi: Core.Strapi }) {
		const enabled = strapi.config.get('admin.transfer.remote.enabled', true);
		strapi.log.info(
			`Remote data transfer is ${enabled ? 'ENABLED' : 'DISABLED'}`,
		);
		const salt = strapi.config.get('admin.transfer.token.salt', '');
		strapi.log.info(
			`Remote data transfer salt is ${salt}`,
		);

		await setMissingBreederRoles(strapi);
		try {
			await allowBreederCIdPerRole(strapi);
		} catch (error) {
			strapi.log.error(
				'[Bootstrap] Unique-Index auf breeders.c_id konnte nicht angepasst werden',
				error,
			);
		}

		const searchCron = process.env.SEARCH_REINDEX_CRON || '0 3 * * *';
		if (isSearchEnabled()) {
			cron.schedule(
				searchCron,
				async () => {
					try {
						await reindexAll(strapi);
					} catch (error) {
						strapi.log.error('[Search] Nächtliche Vollindexierung fehlgeschlagen', error);
					}
				},
				{ timezone: 'Europe/Berlin' },
			);
			strapi.log.info(`[Search] Vollindexierung geplant: ${searchCron} (Europe/Berlin)`);
		} else {
			strapi.log.info('[Search] Vollindexierung nicht geplant, MEILI_HOST fehlt');
		}

		const uid = 'api::form-instance.form-instance';

		try {
			const docService = strapi.documents(uid);

			if (docService) {
				const originalCreate = docService.create.bind(docService);

				docService.create = async (params: any) => {
					const result = await originalCreate(params);

					try {
						if (result && result.documentId) {
							await strapi.service(uid).sendConfirmationEmail(result.documentId);
						}
					} catch (err) {
						strapi.log.error('Error sending confirmation email in document service extension', err);
					}

					return result;
				};
				strapi.log.info('[Bootstrap] Extended form-instance create with form notification emails');
			}
		} catch (error) {
			strapi.log.error('Failed to extend form-instance document service', error);
		}
	},
};
