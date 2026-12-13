import service from './service';
import dog from '../../services/dog';
import litter from '../../services/litter';
import breeder from '../../services/breeder';
import geolocation from '../../services/geolocation';
import geolocationSync from './geolocation-sync';
import importStrapiDaten from './import-strapi-daten';
import txtExport from './txt-export';
import tikReport from './tik-report';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const services: Record<string, any> = {
  service,
  dog,
  breeder,
  litter,
  geolocation,
  'geolocation-sync': geolocationSync,
  'import-strapi-daten': importStrapiDaten,
  'txt-export': txtExport,
  'tik-report': tikReport,
}

export default services
