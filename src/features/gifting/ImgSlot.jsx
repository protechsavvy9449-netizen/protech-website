import { ImageSlotIcon } from "../../components/ui/icons";

/**
 * Shared "no image yet" placeholder for gifting cards/galleries — mirrors
 * App.jsx's ImgSlot exactly (same .imgslot class, icon only, no text) so the
 * two can't drift apart again. Size varies by call site (grid card vs.
 * gallery vs. related-product thumbnail), so it's a prop here.
 */
export default function ImgSlot({ size = 24 }) {
  return (
    <div className="imgslot">
      <ImageSlotIcon size={size} />
    </div>
  );
}
