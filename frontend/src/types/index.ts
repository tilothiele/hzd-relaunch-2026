import type { BlocksContent } from '@strapi/blocks-react-renderer'

export interface Announcement {
	documentId: string
	AnnouncementContent: string
	LinkUrl?: string | null
	VisibilityDays: number
	publishedAt?: string | null
	createdAt?: string | null
}

export interface ComponentLayoutPadding {
	Top: 'small' | 'middle' | 'large' | null
	Bottom: 'small' | 'middle' | 'large' | null
}

export interface Image {
	url: string
	alternativeText?: string | null
	width?: number | null
	height?: number | null
	caption?: string | null
	previewUrl?: string | null
	formats?: any | null
}

export interface ActionButton {
	Label?: string | null
	Link?: string | null
	Primary?: boolean | null
}


export interface SlideItem {
	id?: string
	Headline?: string | null
	Subheadline?: string | null
	HeroImage?: Image | null
	ActionButton?: ActionButton | null
}

export interface HeroSectionSlideShow {
	__typename: 'ComponentBlocksHeroSectionSlideShow'
	Headline?: SlideItem[] | null
}

export type AiNote = 'AiGenerated' | 'AiModified'

export interface CardItem {
	id?: string
	Headline?: string | null
	Subheadline?: string | null
	TeaserText?: string | null
	BackgroundImage?: Image | null
	DisplayFormat?: 'fill' | 'fit' | null
	ActionButton?: ActionButton | null
	AiNote?: AiNote | null
}

export interface CardSection {
	__typename: 'ComponentBlocksCardSection'
	id?: string
	CardHeadline?: string | null
	CardColumnsOddEven?: 'Odd' | 'Even' | null
	CardItem?: CardItem[] | null
	CardsAnchor?: string | null
	CardLayout?: 'Full_Cover' | 'Bordered_Box' | null
	CardsPadding?: ComponentLayoutPadding | null
}

export interface RichTextSection {
	__typename: 'ComponentBlocksRichTextSection'
	Title?: string | null
	Subtitle?: string | null
	RichTextOddEven?: 'Odd' | 'Even' | null
	RichTextContent?: string | null
	RichTextAnchor?: string | null
	RichTextPadding?: ComponentLayoutPadding | null
}

export interface File {
	url: string
	name?: string | null
	ext?: string | null
	mime?: string | null
	size?: number | null
}

export interface SupplementalDocument {
	documentId?: string
	Name?: string | null
	Description?: string | unknown | null // Blocks field - can be JSON object, JSON string or HTML depending on Strapi version
	ShortId?: string | null
	SortOrd?: number | null
	/** Optionales Download-Dokument – wird i.d.R. alternativ zu ExternalLink genutzt, beide können aber auch parallel gepflegt sein */
	DownloadDocument?: File[] | null
	ExternalLink?: string | null
	ExternalLinkName?: string | null
	VisibilityStart?: string | null
	VisibilityEnd?: string | null
	supplemental_document_groups?: SupplementalDocumentGroup[] | null
}

export interface SupplementalDocumentGroup {
	/** Strapi-Datenbank-ID (REST / ältere Antworten) */
	id?: string | number | null
	documentId?: string
	Name?: string | null
	SortOrd?: number | null
	supplemental_documents?: SupplementalDocument[] | null
	supplemental_documents_connection?: {
		nodes: SupplementalDocument[]
	} | null
}

export interface SupplementalDocumentGroupSection {
	__typename: 'ComponentBlocksSupplementalDocumentGroupSection'
	SupplementalsOddEven?: 'Odd' | 'Even' | null
	GroupHeadline?: string | null
	supplemental_document_group?: SupplementalDocumentGroup | null
	GroupAnchor?: string | null
}

export interface TeaserTextWithImageSection {
	__typename: 'ComponentBlocksTeaserTextWithImage'
	TeaserOddEven?: 'Odd' | 'Even' | null
	TeaserHeadline?: string | null
	TeaserText?: string | null
	Image?: Image | null
	ImagePosition?: 'left' | 'right' | null
	ActionButton?: ActionButton | null
	TeaserAnchor?: string | null
	TTWI_Padding?: ComponentLayoutPadding | null
}

export interface BulletItem {
	id?: string
	Headline?: string | null
	ItemBody?: string | null
}

export interface TextColumn {
	id?: string
	ColumnHeadline?: string | null
	ColumnText?: string | null
	ColumnActionButton?: ActionButton | null
	BulletItems?: BulletItem[] | null
}

export interface TextColumnsSection {
	__typename: 'ComponentBlocksTextColumnsSection'
	TextColumnsOddEven?: 'Odd' | 'Even' | null
	TextColumnsHeadline?: string | null
	TextColumnsSubHeadline?: string | null
	TextColumn?: TextColumn[] | null
	TextColumnsAnchor?: string | null
	Padding?: ComponentLayoutPadding | null
}

export interface ImageGallerySection {
	__typename: 'ComponentBlocksImageGallerySection'
	GalleryHeadline?: string | null
	GalleryImages?: Image[] | null
	ImageGalleryAnchor?: string | null
}

export interface DetailedImageItem {
	id?: string
	DetailedImageHeadline?: string | null
	DetailedImage?: Image | null
	DetailedImageDescription?: string | null
}

export interface DetailedImageGallerySection {
	__typename: 'ComponentBlocksDetailedImageGallerySection'
	DetailedImagesHeadline?: string | null
	DetailedImagesAnchor?: string | null
	DetailedImage?: DetailedImageItem[] | null
}

export interface SimpleCtaSection {
	__typename: 'ComponentBlocksSimpleCtaSection'
	CtaHeadline?: string | null
	CtaInfoText?: BlocksContent | null
	CtaBackgroundImage?: Image | null
	CtaActionButton?: (ActionButton | null)[] | null
	SimpleCtaAnchor?: string | null
}

export interface ActionImage {
	id?: string
	LinkImage?: Image | null
	ActionLink?: string | null
	ActionTitle?: string | null
}

export interface ActionImagesSection {
	__typename: 'ComponentBlocksActionImagesSection'
	ActionImage?: (ActionImage | null)[] | null
}

export type HeroLayout =
	| 'Image_left'
	| 'Image_right'
	| 'full_width'
	| 'full_text_below'
	| 'Image left'
	| 'Image right'
	| 'full width'
	| 'full text below'

export interface SimpleHeroSection {
	__typename: 'ComponentBlocksSimpleHeroSection'
	HeroAnchor?: string | null
	HeroHeadline?: string | null
	HeroTeaser?: string | null
	HeroImage?: Image | null
	HeroImageMouseOver?: Image | null
	HeroLayout?: HeroLayout | null
	HeroCta?: ActionButton | null
	FullWidth?: boolean | null
	ShowLog?: boolean | null
	FadingBorder?: boolean | null
	Height?: 'small' | 'medium' | 'tall' | null
	AiNote?: AiNote | null
}

export interface ContactGroupSection {
	__typename: 'ComponentBlocksContactGroupSection'
	ContactGroup?: ContactGroup | null
	ContactGroupAnchor?: string | null
}

export interface EmailAddressOption {
	id: string
	Email: string
	DisplayName?: string | null
}

export interface ContactMailerSection {
	__typename: 'ComponentBlocksContactMailerSection'
	id?: string
	ContactMailerAnchor?: string | null
	ContactMailerHeadline?: string | null
	ContactMailerInfotext?: string | null
	ReceipientOptions?: EmailAddressOption[] | null
}

export interface NewsArticlesSection {
	__typename: 'ComponentBlocksNewsArticlesSection'
	id: string
	MaxArticles: number
	news_article_category?: NewsArticleCategory
	NewsArticlesAnchor?: string
	HideCategoryName?: boolean
	HideCategoryDescription?: boolean
}

export interface BundleDocuments {
	id: string
	Name?: string | null
	Document?: File | null
}

export interface DocumentBundle {
	id: string
	BundleName?: string | null
	BundleDocument?: BundleDocuments[] | null
}

export interface DocumentBundleSection {
	__typename: 'ComponentBlocksDocumentBundleSection'
	id: string
	DBSName?: string | null
	DBSDescription?: string | null
	DocumentBundle?: DocumentBundle[] | null
	DocumentBundleAnchor?: string | null
}

export interface TableOfContentSection {
	__typename: 'ComponentBlocksTableOfContentSection'
	TocHeadline?: string | null
	TocLink?: ActionButton[] | null
}

export interface Champion {
	documentId: string
	ChampionshipTitles?: BlocksContent | null
	DateOfChampionship?: string | null
	ChampinAvatar?: Image | null
	hzd_plugin_dog?: Dog | null
}

export interface NewsArticleSearchParams {
	categoryDocumentId?: string
	categorySlug?: string
	searchPhrase?: string
	newsArticleTagIds?: string[]
	page?: number
	pageSize?: number
	sort?: string | string[]
}

export interface NewsArticleTag {
	documentId: string
	Label?: string | null
	TagColorHexCode?: string | null
	TagBgColorHexCode?: string | null
}

export interface NewsArticleSearchPageResult {
	newsArticles: NewsArticle[]
	pageInfo: {
		total: number
		page: number
		pageSize: number
		pageCount: number
	}
}

export interface ChampionSearchParams {
	page?: number
	pageSize?: number
	sort?: string | string[]
	year?: number
	dogName?: string
}

export interface ChampionSearchPageResult {
	nodes: Champion[]
	pageInfo: {
		total: number
		page: number
		pageSize: number
		pageCount: number
	}
}

export interface ChampionsSection {
	__typename: 'ComponentBlocksChampionsSection'
	id: string
}

export interface PassedDogsSection {
	__typename: 'ComponentBlocksPassedDogsSection'
	id: string
}

export interface BbDocument {
	id?: string | number | null
	Description?: string | null
	BBFile?: File | null
	Ord?: number | null
}

export interface BlackBoardEntry {
	id?: string | number | null
	Headline?: string | null
	TeaserText?: string | null
	BBMessage?: BlocksContent | string | null
	BBDateOfPublication?: string | null
	BBDocument?: BbDocument[] | null
}

export interface BlackBoard {
	id?: string | number | null
	documentId?: string | null
	BBHeadline?: string | null
	BBDescription?: BlocksContent | string | null
	BlackBoardEntry?: BlackBoardEntry[] | null
}

export interface BlackBoardSection {
	__typename: 'ComponentBlocksBlackBoardSection'
	id?: string | number | null
	black_board?: BlackBoard | null
}

export interface FormSection {
	__typename: 'ComponentBlocksFormSection'
	id?: string | number | null
	form?: Form | null
}

export interface MdTextSection {
	__typename: 'ComponentBlocksMdTextSection'
	id?: string | number | null
	MarkdownText?: string | null
}

export interface AdventDay {
	id?: string | number | null
	Day?: number | null
	GreetingOfTheDay?: string | null
	AdventImage?: Image | null
	TuerchenImage?: Image | null
}

export interface AdventCalendar {
	documentId?: string | null
	Description?: string | null
	Hintergrundfarbe?: string | null
	Ankuendigung?: BlocksContent | null
	KalenderPlatzhalter?: Image | null
	KalenderPlatzhalterAiNote?: AiNote | null
	SchlussGruesse?: BlocksContent | null
	SchlussBild?: Image | null
	SchlussBildAiNote?: AiNote | null
	TageVorlauf?: number | null
	TageNachlauf?: number | null
	Jahr?: number | null
	AdventDay?: AdventDay[] | null
}

export interface AdventCalendarSection {
	__typename: 'ComponentBlocksAdventCalendarSection'
	id?: string | number | null
	TestDate?: string | null
	advent_calendar?: AdventCalendar | null
	AdventKalenderPadding?: ComponentLayoutPadding | null
}

export type StartpageSection = HeroSectionSlideShow | CardSection | RichTextSection | SupplementalDocumentGroupSection | TeaserTextWithImageSection | TextColumnsSection | ImageGallerySection | DetailedImageGallerySection | SimpleCtaSection | ActionImagesSection | ContactGroupSection | NewsArticlesSection | ContactMailerSection | SimpleHeroSection | DocumentBundleSection | TableOfContentSection | ChampionsSection | PassedDogsSection | BlackBoardSection | FormSection | MdTextSection | AdventCalendarSection

export type PageSection = StartpageSection

export interface ComponentPermissionRestriction {
	id: string
	Public: boolean
	Authenticated: boolean
	user_groups?: UserGroup[] | null
}

export interface Page {
	slug?: string | null
	title?: string | null
	LogoBackground?: boolean | null
	Restriction?: ComponentPermissionRestriction | null
	Sections?: PageSection[] | null
}

export interface Footer {
	SupportEmail?: string | null
	contacts?: Contact[] | null
}

export interface PartnerLink {
	id?: string
	Logo?: Image | null
	PartnerLinkUrl?: string | null
	AltText?: string | null
}

export interface HzdSetting {
	DefaultAvatarS?: Image | null
	DefaultAvatarSM?: Image | null
	DefaultAvatarB?: Image | null
	DefaultBreederAvatar?: Image | null
	DefaultLitterAvatar?: Image | null
	DefaultChanpionAvatar?: Image | null
}

export interface GlobalLayout {
	Logo?: Image | null
	Footer?: Footer | null
	Menu?: Menu | null
	MenuStyle: 'Classic' | 'StickyTransparent'
	DrawerMenu?: Menu | null
	Copyright?: string | null
	SocialLinkFB?: string | null
	SocialLinkYT?: string | null
	SocialLinkIG?: string | null
	HzdSetting?: HzdSetting | null
	SOS?: ComponentLayoutSOS | null
	Sections?: StartpageSection[] | null
	PartnerLink?: PartnerLink[] | null
	datenschutz?: Pick<Page, 'slug' | 'title'> | null
	page?: Page | null
	authenticated_page?: Page | null
	announcements?: Announcement[] | null
	CalendarHeader?: SimpleHeroSection | null
	ResultsHeader?: SimpleHeroSection | null
	GalleryDescription?: unknown[] | null
}

export interface ComponentLayoutSOS {
	ShowSOS: boolean
	SosTitle?: string | null
	SosLink?: string | null
}

export interface Contact {
	documentId: string
	avatar?: Image | null
	position?: number | null
	member?: {
		id?: string | number
		documentId: string
		firstName?: string | null
		lastName?: string | null
	} | null
	contact_group?: ContactGroup | null
	Headline?: string | null
	Name?: string | null
	Street?: string | null
	ZipCity?: string | null
	Phone?: string | null
	Email1?: string | null
	Email2?: string | null
	Introduction?: string | null
	createdAt?: string | null
	updatedAt?: string | null
	publishedAt?: string | null
}

export interface ContactGroup {
	documentId: string
	ContactGroupName?: string | null
	GroupImage?: Image | null
	GroupDescription?: unknown | null
	contacts?: Contact[] | null
	DetailsLink?: ActionButton[] | null
	createdAt?: string | null
	updatedAt?: string | null
	publishedAt?: string | null
}

export interface ContactData {
	data: Contact[]
}

export interface HomepageSection {
	title: string
	text: string
	buttonText?: string | null
	buttonLink?: string | null
	backgroundColor?: string | null
	textColor?: string | null
	order?: number | null
}

export interface HomepageSectionData {
	data: HomepageSection[]
}

export interface Menu {
	items: MenuItem[]
}

export interface MenuItem {
	name: string
	id?: string
	url?: string
	icon?: string // Added icon for DrawerMenu
	children?: MenuItem[]
}

export interface UsersPermissionsMeRole {
	id: string
	name: string
	description?: string | null
	type?: string | null
}

export interface UserGroup {
	id?: number | string | null
	documentId?: string | null
	Name?: string | null
	key?: string | null
}

export interface AuthUser {
	id: string
	documentId: string
	cId?: number | null
	username: string
	email?: string | null
	cEmail?: string | null
	confirmed?: boolean | null
	blocked?: boolean | null
	role?: UsersPermissionsMeRole | null
	user_groups?: UserGroup[] | null
	deckrueden_info?: { documentId: string } | null
	title?: string | null
	membershipNumber?: number | null
	dateOfBirth?: string | null
	firstName?: string | null
	lastName?: string | null
	DisplayName?: string | null
	region?: string | null
	address1?: string | null
	address2?: string | null
	countryCode?: string | null
	zip?: string | null
	city?: string | null
	phone?: string | null
	locationLat?: number | null
	locationLng?: number | null
}

export interface PuppyAmount {
	id?: string
	Total?: number | null
	Available?: number | null
}

export interface GeoLocation {
	lat: number
	lng: number
}

export interface DogDocument {
	id: string
	Description?: string | null
	MediaFile?: File[] | null
}

export interface Dog {
	documentId: string
	Slug?: string | null
	givenName?: string | null
	fullKennelName?: string | null
	sex?: 'M' | 'F' | null
	color?: 'S' | 'SM' | 'B' | null
	Height?: number | null
	dateOfBirth?: string | null
	dateOfDeath?: string | null
	microchipNo?: string | null
	cStudBookNumber?: string | null
	father?: Dog | null
	mother?: Dog | null
	owner?: {
		id?: string | number
		documentId: string
		firstName?: string | null
		lastName?: string | null
		address1?: string | null
		address2?: string | null
		zip?: string | null
		city?: string | null
		countryCode?: string | null
		phone?: string | null
		email?: string | null
		cEmail?: string | null
		locationLat?: number | null
		locationLng?: number | null
	} | null
	cFertile?: boolean | null
	Exhibitions?: string | null
	BreedSurvey?: string | null
	withersHeight?: string | null
	Disabled?: boolean | null
	BreedersIntroduction?: string | null
	MemosDraft?: string | null
	MemosReleased?: string | null
	DogOwnersMessage?: string | null
	isDirty?: boolean | null
	NonHzdOriginNote?: string | null
	breeder?: {
		kennelName?: string | null
		Address?: {
			FullName?: string | null
			Zip?: string | null
			City?: string | null
		} | null
		BreedersIntroduction?: string | null
		HasNoDogsAvailabe?: boolean | null
	} | null
	Images?: Image[] | null
	avatar?: Image | null
	DogDocument?: DogDocument[] | null
	HD?: string | null
	SOD1?: string | null
	Genprofil?: boolean | null
	EyesCheck?: boolean | null
	HeartCheck?: boolean | null
	ColorCheck?: boolean | null
}

export interface DogSearchResult {
	hzdPluginDogs_connection: {
		nodes: Dog[]
		pageInfo: {
			total: number
			page: number
			pageSize: number
			pageCount: number
		}
	}
}

export interface Address {
	id: string
	FullName?: string | null
	Address1?: string | null
	Address2?: string | null
	CountryCode?: string | null
	Zip?: string | null
	City?: string | null
	locationLat?: number | null
	locationLng?: number | null
}

export interface Breeder {
	documentId: string
	Slug?: string | null
	cId?: number | null
	BreederRole?: 'B' | 'S' | null
	kennelName?: string | null
	breedingLicenseSince?: string | null
	IsActive?: boolean | null
	HasNoDogsAvailabe?: boolean | null
	Disable?: boolean | null
	BreedersIntroduction?: string | null
	BreedersIntroDraft?: string | null
	isDirty?: boolean | null
	WebsiteUrl?: string | null
	WebsiteUrlDraft?: string | null
	InternalNotes?: string | null
	BreedersMessage?: string | null
	avatar?: Image | null
	Address?: Address | null
	BreederEmail?: string | null
	Phone?: string | null
	owner_members?: AuthUser[] | null
	dogs?: Dog[] | null
}

export interface BreederSearchResult {
	hzdPluginBreeders_connection: {
		nodes: Breeder[]
		pageInfo: {
			total: number
			page: number
			pageSize: number
			pageCount: number
		}
	}
}

export interface Litter {
	documentId: string
	plannedDateOfBirth?: string | null
	expectedDateOfBirth?: string | null
	dateOfBirth?: string | null
	LitterStatus: 'Planned' | 'Manted' | 'Littered' | 'Closed'
	StatusMessage?: string | null
	StatusMessageDraft?: string | null
	StatusMessageDirtyFlag?: boolean | null
	AmountRS?: PuppyAmount | null
	AmountRSM?: PuppyAmount | null
	AmountRB?: PuppyAmount | null
	AmountHS?: PuppyAmount | null
	AmountHSM?: PuppyAmount | null
	AmountHB?: PuppyAmount | null
	OrderLetter: string
	breeder?: Breeder | null
	mother?: {
		documentId: string
		fullKennelName?: string | null
		givenName?: string | null
		avatar?: Image | null
		color?: 'S' | 'SM' | 'B' | null
	} | null
	stuntDog?: {
		documentId: string
		fullKennelName?: string | null
		givenName?: string | null
		NonHzdOriginNote?: string | null
		avatar?: Image | null
		color?: 'S' | 'SM' | 'B' | null
	} | null
	PuppyImage?: Image | null
}

export interface LitterSearchResult {
	hzdPluginLitters_connection: {
		nodes: Litter[]
		pageInfo: {
			total: number
			page: number
			pageSize: number
			pageCount: number
		}
	}
}

export interface IndexPage {
	Sections?: StartpageSection[] | null
}

export interface PagesQueryResult {
	pages?: Page[] | null
}

export interface IndexPageQueryResult {
	indexPage: IndexPage
}

export interface GlobalLayoutQueryResult {
	globalLayout: GlobalLayout
	hzdSetting?: HzdSetting | null
	announcements?: Announcement[] | null
}

export interface ContactsQueryResult {
	hzdPluginContacts: ContactData
}

export interface HomepageSectionsQueryResult {
	hzdPluginHomepageSections: HomepageSectionData
}

export interface Calendar {
	documentId: string
	Name?: string | null
	ColorSchema?: string | null
	Ord?: number | null
}

export interface CalendarDocument {
	Description?: string | null
	MediaFile?: {
		url: string
		name?: string | null
		ext?: string | null
		alternativeText?: string | null
	} | null
	VisibleFrom?: string | null
	VisibleTo?: string | null
}

export interface CalendarItem {
	documentId: string
	Headline: string
	Description?: BlocksContent | any | null
	Date?: string | null
	Time?: string | null
	DateTo?: string | null
	LongDescription?: string | null
	AnmeldeLink?: string | null
	ErgebnisLink?: string | null
	ErgebnisText?: string | null
	Region?: string | null
	form?: {
		documentId: string
	} | null
	CalendarDocument?: CalendarDocument[] | null
	calendar?: Calendar | null
	VisibleFrom?: string | null
	VisibleTo?: string | null
	DueDate?: string | null
	AnmeldeLinkVisibleFrom?: string | null
	ErgebnisLinkVisibleFrom?: string | null
	FlagHide?: boolean | null
	createdAt?: string | null
	updatedAt?: string | null
	publishedAt?: string | null
}

export interface CalendarSearchResult {
	calendars: Calendar[]
}

export interface CalendarItemSearchResult {
	calendarEntries: CalendarItem[]
}

export interface ShortTextInput {
	__typename: 'ComponentFormShortTextInput'
	id?: string
	MinLength?: number | null
	MultiLine?: boolean | null
	STName?: string | null
}

export interface EmailAddress {
	__typename: 'ComponentFormEmailAdress'
	id?: string
	EAName?: string | null
	EARequired?: boolean | null
}

export interface TextArea {
	__typename: 'ComponentFormTextArea'
	id?: string
	TAName?: string | null
}

export interface NumberInput {
	__typename: 'ComponentFormNumberInput'
	id?: string
	NIName?: string | null
	NIMinValue?: number | null
	NIMaxValue?: number | null
	NIRequired?: boolean | null
}

export interface Choice {
	__typename: 'ComponentFormChoice'
	id?: string
	CName?: string | null
	CRequired?: boolean | null
	MultipleChoice?: boolean | null
	Options?: string[] | null
}

export interface BooleanChoice {
	__typename: 'ComponentFormBooleanChoice'
	id?: string
	BCName?: string | null
	BCRequired?: boolean | null
	BCRequiredValue?: boolean | null
}

export interface GroupSeparator {
	__typename: 'ComponentFormFldGroupSeparator'
	id?: string
	GroupName?: string | null
}

export interface StaticText {
	__typename: 'ComponentFormFldStaticText'
	id?: string
	StaticContent?: string | null
}

export interface StandardIdentifier {
	__typename: 'ComponentFormStandardIdentifiers'
	id?: string
	EMail?: 'Erforderlich' | 'Ja' | 'Nein' | null
	MembershipNumber?: 'Erforderlich' | 'Ja' | 'Nein' | null
	FirstName?: 'Erforderlich' | 'Ja' | 'Nein' | null
	LastName?: 'Erforderlich' | 'Ja' | 'Nein' | null
	Street?: 'Erforderlich' | 'Ja' | 'Nein' | null
	Zip?: 'Erforderlich' | 'Ja' | 'Nein' | null
	City?: 'Erforderlich' | 'Ja' | 'Nein' | null
	CountryCode?: 'Erforderlich' | 'Ja' | 'Nein' | null
	Phone?: 'Erforderlich' | 'Ja' | 'Nein' | null
}

export interface DogStandardIdentifier {
	__typename: 'ComponentFormDogStandardIdentifier'
	id?: string
	GivenName?: 'Erforderlich' | 'Ja' | 'Nein' | null
	KennelName?: 'Erforderlich' | 'Ja' | 'Nein' | null
	ChipNo?: 'Erforderlich' | 'Ja' | 'Nein' | null
	Zuchtbuchnummer?: 'Erforderlich' | 'Ja' | 'Nein' | null
	DateOfBirth?: 'Erforderlich' | 'Ja' | 'Nein' | null
}

export interface FormSubmitButton {
	__typename: 'ComponentFormFormSubmitButton'
	id?: string
	FSBName?: string | null
}

export type FormField = ShortTextInput | EmailAddress | TextArea | NumberInput | Choice | BooleanChoice | GroupSeparator | StaticText | FormSubmitButton | StandardIdentifier | DogStandardIdentifier

export interface Form {
	documentId: string
	Name?: string | null
	event_admins?: {
		documentId: string
		firstName?: string | null
		lastName?: string | null
	}[] | null
	InclPrivacyPolicy?: boolean | null
	ThankYouMessage?: string | null
	SuccessUrl?: string | null
	SuccessEMail?: string | null
	SendConfirmationMail?: boolean | null
	loeschempfehlung?: string | null
	FormFields?: FormField[] | null
	createdAt?: string | null
	updatedAt?: string | null
}

export interface FormQueryResult {
	forms: Form[]
}

export interface FormInstance {
	documentId: string
	form?: {
		documentId: string
		Name?: string | null
	} | null
	Content?: Record<string, unknown> | null
	ClientIP?: string | null
	createdAt?: string | null
	updatedAt?: string | null
}

export interface FormSearchResult {
	forms: Form[]
}

export interface FormInstanceSearchResult {
	formInstances: FormInstance[]
}

export interface CreateFormInstanceResult {
	createFormInstance: {
		data: FormInstance
	}
}

export interface Author {
	documentId: string
	FirstName?: string | null
	LastName?: string | null
	DisplayName?: string | null
	Slug?: string | null
	Avatar?: Image | null
	Profession?: string | null
	AcademicTitle?: string | null
	Sex?: 'Male' | 'Female' | null
	Bio?: string | null
	AuthorIntroduction?: string | null
	ExternalPublication?: ActionButton[] | null
}

export interface SEO {
	MetaTitle?: string | null
	MetaDescription?: string | null
	MetaKeywords?: string | null
	CanonicalURL?: string | null
	MetaRobots?: string | null
	StructuredData?: unknown | null
	MetaSocial?: MetaSocial[] | null
	author?: Author | null
}

export interface MetaSocial {
	SocialNetwork?: string | null
	Title?: string | null
	Description?: string | null
	Image?: Image | null
}

export interface NewsArticleCategory {
	documentId: string
	CategoryName?: string | null
	Slug?: string | null
	CategoryTeaserText?: string | null
	FeatureTitle?: string | null
	CategoryDescription?: string | null
	CategoryImage?: Image | null
	ContentSections?: PageSection[] | null
}

export interface NewsArticle {
	documentId: string
	Headline?: string | null
	SubHeadline?: string | null
	TeaserText?: string | null
	Slug?: string | null
	DateOfPublication?: string | null
	publishedAt?: string | null
	FeaturedArticle?: boolean | null
	Image?: Image | null
	SEO?: SEO | null
	category?: NewsArticleCategory | null
	NewsContentSections?: PageSection[] | null
	news_article_tags?: {
		Label?: string | null
		TagColorHexCode?: string | null
		TagBgColorHexCode?: string | null
	}[] | null
}

export interface ChannelSubscriptions {
	aktuelles: boolean
	berichte: boolean
	hovipedia: boolean
	welpen: boolean
	terminkalender: boolean
	ergebnisse: boolean
	notvermittlungen: boolean
	testnachrichten: boolean
}

export interface Subscription {
	documentId: string
	endpoint: string
	p256dh?: string | null
	auth?: string | null
	channels?: ChannelSubscriptions | null
	publishedAt?: string | null
}

export interface PhotoboxImageCollection {
	documentId: string
	CollectionDescription?: string | null
	Location?: string | null
	photogapher?: AuthUser | null
	photos?: PhotoboxImage[] | null
	createdAt?: string | null
	updatedAt?: string | null
	publishedAt?: string | null
}

export interface PhotoboxImage {
	documentId: string
	S3Path?: string | null
	origin?: AuthUser | null
	RenderedPersons?: string | null
	ReneredDogs?: string | null
	UserMessage?: string | null
	photobox_image_collection?: PhotoboxImageCollection | null
	Thumbnail?: Image | null
	createdAt?: string | null
	updatedAt?: string | null
	publishedAt?: string | null
}

export interface GalleryImage {
	documentId: string
	GalleryImageMedia?: Image | null
	Photographer?: AuthUser | null
	PhotographerName?: string | null
	ImageDescription?: string | null
	DateOfSubmission?: string | null
	DateOfPicture: string
	FeaturedImage?: boolean | null
	fit?: 'cover' | 'fill' | null
	createdAt?: string | null
	updatedAt?: string | null
	publishedAt?: string | null
}

export interface GalleryImagesQueryResult {
	galleryImages: GalleryImage[]
}
