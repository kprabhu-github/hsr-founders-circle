import { Camera, EyeOff, Hand, ShieldCheck, Trash2 } from "lucide-react";
import Gallery from "@/components/Gallery";
import EmptyState from "@/components/EmptyState";
import { CtaBand, FaqSection, FeatureSection } from "@/components/PageSections";
import { communityPhotos, contact } from "@/lib/community";
import { isPreviewMode } from "@/lib/preview";
import SurrealArt from "@/components/SurrealArt";

export const metadata = { title: "Founder Meetups & Photo Gallery" };

const PHOTO_PROMISE = [
  { Icon: Hand, title: "Consent first", body: "We only publish photos that the people in them are comfortable with." },
  { Icon: EyeOff, title: "Opt out any time", body: "Tell an organizer at a gathering and you won't appear in shared photos." },
  { Icon: Trash2, title: "Removed on request", body: "Spot yourself in a photo you'd rather not be in? Ask and it comes down." },
  { Icon: ShieldCheck, title: "Private stays private", body: "Some gatherings are off the record. Those photos are never shared publicly." },
];

export default function GalleryPage() {
  const hasRealPhotos = communityPhotos.length > 0;
  const removalContact = contact.email ? <>email <a href={`mailto:${contact.email}`}>{contact.email}</a></> : <>tell any Circle organizer</>;

  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <div className="page-heading has-art">
          <span className="eyebrow">MEETUPS IN ACTION</span>
          <h1>Founders in <span>the Circle.</span></h1>
          <p>
            {isPreviewMode && !hasRealPhotos
              ? "A home for founder conversations, roundtables, meetups, speaker sessions and get-togethers. Replace all concept photography with authorized real Founder Circle media before launch."
              : "Founder conversations, roundtables, meetups and get-togethers from across the Circle — shared with the permission of the people in them."}
          </p>
          <SurrealArt name="gallery" className="heading-art" />
        </div>
        {hasRealPhotos ? (
          <div className="real-photo-grid gallery-real">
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
            art="gallery"
            eyebrow="GALLERY"
            title="Photos from our next gathering will live here."
            body="We only share photos that the people in them have agreed to. Join the Circle to be at the next one."
            points={["Photos are shared only with the agreement of the people in them", "Be there at the next gathering and see yourself here"]}
            actionHref="/join"
            actionLabel="Join the Circle"
          />
        )}
      </div>

      <FeatureSection
        id="photo-promise-heading"
        eyebrow="OUR PHOTO PROMISE"
        title={<>Your face, <span className="text-red">your choice.</span></>}
        description="Gatherings are for real conversations. Photos should never make anyone feel watched."
        items={PHOTO_PROMISE}
        columns={4}
        tone="paper"
      />

      <FaqSection
        id="gallery-faq-heading"
        title={<>About <span className="text-red">photos.</span></>}
        items={[
          { q: "How do I get a photo of me removed?", a: <>Just {removalContact} with the photo, and it will be taken down.</> },
          { q: "Can I share photos I took at a gathering?", a: "Please do — with the people in them. If you'd like them added here, share them with an organizer, who will check consent first." },
          { q: "Are all gatherings photographed?", a: "No. Some are deliberately off the record so people can speak freely. Organizers say so at the start." },
        ]}
      />

      <CtaBand title={<>Be in the <span>next photo.</span></>} body="Or happily out of it. Either way, join the Circle for the next gathering." href="/join" label="Join the Circle" />
    </div>
  );
}
