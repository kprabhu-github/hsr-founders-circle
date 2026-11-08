import { Camera } from "lucide-react";
import Gallery from "@/components/Gallery";
import EmptyState from "@/components/EmptyState";
import { communityPhotos } from "@/lib/community";
import { isPreviewMode } from "@/lib/preview";

export const metadata = { title: "Founder Meetups & Photo Gallery" };

export default function GalleryPage() {
  const hasRealPhotos = communityPhotos.length > 0;
  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-heading">
          <span className="eyebrow">MEETUPS IN ACTION</span>
          <h1>Founders in <span>the Circle.</span></h1>
          <p>
            {isPreviewMode && !hasRealPhotos
              ? "A home for founder conversations, roundtables, meetups, speaker sessions and get-togethers. Replace all concept photography with authorized real HSR Founders Circle media before launch."
              : "Founder conversations, roundtables, meetups and get-togethers from across the Circle — shared with the permission of the people in them."}
          </p>
        </div>
        {hasRealPhotos ? (
          <div className="real-photo-grid">
            {communityPhotos.map((photo) => (
              <figure key={photo.src}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.src} alt={photo.alt} loading="lazy" />
                {photo.caption && <figcaption>{photo.caption}</figcaption>}
              </figure>
            ))}
          </div>
        ) : isPreviewMode ? (
          <Gallery />
        ) : (
          <EmptyState
            Icon={Camera}
            title="Photos from our next gathering will live here."
            body="We only share photos that the people in them have agreed to. Join the Circle to be at the next one."
            actionHref="/join"
            actionLabel="Join the Circle"
          />
        )}
      </div>
    </div>
  );
}
