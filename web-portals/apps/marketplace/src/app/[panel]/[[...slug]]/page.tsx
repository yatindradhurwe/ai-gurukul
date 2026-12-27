import { routes } from "@/routes";

// Real records have ids that are not known when the app is built. Unknown ids still end in "not found".
export const dynamicParams = true;
export const generateStaticParams = routes.pageParams;
export const generateMetadata = routes.metadata;
export default routes.Page;
