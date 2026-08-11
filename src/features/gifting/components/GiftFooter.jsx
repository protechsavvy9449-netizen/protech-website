import { SiteFooter } from "../../../components/SiteFooter";
import { GIFTING_FOOTER } from "../../../config/footer";

export const GiftFooter = ({ navigate }) => (
  <SiteFooter navigate={navigate} config={GIFTING_FOOTER} />
);
