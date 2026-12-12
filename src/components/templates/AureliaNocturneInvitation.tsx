"use client";

import { useCallback, useMemo, useState } from "react";
import "@/styles/templates/aurelia-nocturne.css";
import { useInvitationEditor } from "@/components/templates/useInvitationEditor";
import InvitationMusicPlayer, {
  startInvitationMusic,
} from "@/components/templates/shared/invitationMusic";
import AureliaOpening from "@/components/templates/aurelia/AureliaOpening";
import AureliaNav from "@/components/templates/aurelia/AureliaNav";
import AureliaHero from "@/components/templates/aurelia/AureliaHero";
import AureliaCouple from "@/components/templates/aurelia/AureliaCouple";
import AureliaGallery from "@/components/templates/aurelia/AureliaGallery";
import AureliaStory from "@/components/templates/aurelia/AureliaStory";
import AureliaCountdown from "@/components/templates/aurelia/AureliaCountdown";
import AureliaLocation from "@/components/templates/aurelia/AureliaLocation";
import AureliaDress from "@/components/templates/aurelia/AureliaDress";
import AureliaFinal from "@/components/templates/aurelia/AureliaFinal";
import AureliaFooter from "@/components/templates/aurelia/AureliaFooter";
import AureliaAmbiance from "@/components/templates/aurelia/AureliaAmbiance";
import { AureliaGrain } from "@/components/templates/aurelia/AureliaDecor";
import { normalizeAmbianceEffect } from "@/lib/template-ambiance";
import { isSectionEnabled, resolveEnabledSections } from "@/lib/template-sections";
import { type InvitationTemplate, imageUrl } from "@/lib/api";
import { resolveMapsUrl } from "@/lib/maps-href";
import { useAddItemModal } from "@/components/templates/shared/useAddItemModal";
import InvitationShareButton from "@/components/templates/shared/InvitationShareButton";

export default function AureliaNocturneInvitation({
  template,
  editable = false,
}: {
  template: InvitationTemplate;
  editable?: boolean;
}) {
  const [sealed, setSealed] = useState(true);
  const onCoverChange = useCallback((covering: boolean) => setSealed(covering), []);

  const {
    draft,
    content,
    editing,
    field,
    changeImage,
    commitEventDate,
    commitLoveStoryItem,
    addLoveStoryItemFromForm,
    removeLoveStoryItem,
    changeGalleryImage,
    commitGalleryItem,
    addGalleryItemFromForm,
    removeGalleryItem,
    setGalleryLayout,
    setCountdownLayout,
    setLocationLayout,
    setHeroLayout,
    setMeetCoupleLayout,
    setLoveStoryLayout,
    setFooterLayout,
    setStoryLayout,
    setDressColors,
    previewing,
    payOpen,
    commitText,
    themeTitle,
    chrome,
    leaveModal,
  } = useInvitationEditor({
    template,
    editable,
    sectionFamily: "aurelia",
  });

  const heroImageUrl = imageUrl(draft.images, "hero");
  const brideUrl = imageUrl(draft.images, "bride");
  const groomUrl = imageUrl(draft.images, "groom");
  const venueImageUrl = imageUrl(draft.images, "venue");
  const finalImageUrl = imageUrl(draft.images, "envelope");

  const ambianceEffect = normalizeAmbianceEffect(content.ambianceEffect, "aurelia");
  const enabled = useMemo(
    () => resolveEnabledSections("aurelia", content.enabledSections),
    [content.enabledSections]
  );
  const themeClass = /emerald|jade|forest/i.test(themeTitle)
    ? " palette-emerald"
    : /blush|daybreak|dawn/i.test(themeTitle)
      ? " palette-blush"
      : " palette-nocturne";

  const brideInitial = (content.brideName || "").trim().charAt(0) || "E";
  const groomInitial = (content.groomName || "").trim().charAt(0) || "A";
  const sealLabel = `${brideInitial}\u00A0${groomInitial}`;

  const [openAddModal, addItemModal] = useAddItemModal();

  const navLinks = [
    { href: "#hero", label: "Wedding" },
    ...(isSectionEnabled(enabled, "gallery") ? [{ href: "#gallery", label: "Story" }] : []),
    ...(isSectionEnabled(enabled, "location") ? [{ href: "#location", label: "Venue" }] : []),
  ];

  return (
    <main
      className={`aurelia-nocturne relative${themeClass}${editable ? " is-editing" : ""}${
        sealed ? " is-sealed" : ""
      }${!sealed ? " is-open" : ""}`}
    >
      {sealed ? null : chrome}
      {leaveModal}
      {addItemModal}
      <InvitationMusicPlayer
        url={content.selectedSongUrl}
        title={content.selectedSongTitle}
      />
      <AureliaGrain />

      <AureliaOpening
        sealLabel={sealLabel}
        eyebrow={field("hostLabel", "au-eyebrow")}
        title={
          <>
            {field("brideName", "au-gate-name")}
            <em> &amp; </em>
            {field("groomName", "au-gate-name")}
            <br />
            {field("envelopeTagline", "au-gate-sub")}
          </>
        }
        openLabel={content.skipLabel || "Open the invitation"}
        editable={editing}
        onCoverChange={onCoverChange}
        onOpenStart={startInvitationMusic}
      />

      <div className="au-site" aria-hidden={sealed || undefined} inert={sealed || undefined}>
        <AureliaAmbiance effect={ambianceEffect} />
        <AureliaNav
          logo={
            <>
              {brideInitial} &amp; {groomInitial}
            </>
          }
          links={navLinks}
        />

        {isSectionEnabled(enabled, "hero") ? (
          <AureliaHero
            editing={editing}
            layout={content.heroLayout}
            heroImageUrl={heroImageUrl}
            field={field}
            onChangeImage={(file) => changeImage(file, "hero")}
            onLayoutChange={setHeroLayout}
          />
        ) : null}

        {isSectionEnabled(enabled, "couple") ? (
          <AureliaCouple
            editing={editing}
            layout={content.meetCoupleLayout}
            brideUrl={brideUrl}
            groomUrl={groomUrl}
            field={field}
            onChangeImage={(slot, file) => changeImage(file, slot)}
            onLayoutChange={setMeetCoupleLayout}
          />
        ) : null}

        {isSectionEnabled(enabled, "gallery") ? (
          <AureliaGallery
            items={content.galleryItems || []}
            layout={content.galleryLayout}
            editing={editing}
            field={field}
            onLayoutChange={setGalleryLayout}
            onCommitItem={commitGalleryItem}
            onAddItem={() => openAddModal(
              {
                title: "Add Gallery Photo",
                submitLabel: "Add Photo",
                fields: [
                  { type: "image", key: "image", label: "Photo" },
                  { type: "text", key: "title", label: "Title", placeholder: "e.g. Milan, 2019", required: true },
                ],
              },
              ({ values, imageFile }) =>
                addGalleryItemFromForm(values, imageFile)
            )}
            onRemoveItem={removeGalleryItem}
            onChangeImage={changeGalleryImage}
          />
        ) : null}

        {isSectionEnabled(enabled, "story") ? (
          <AureliaStory
            items={content.loveStoryItems || []}
            layout={content.loveStoryLayout}
            editing={editing}
            field={field}
            onLayoutChange={setLoveStoryLayout}
            onCommitItem={commitLoveStoryItem}
            onAddItem={() => openAddModal(
              {
                title: "Add Story Chapter",
                submitLabel: "Add Chapter",
                fields: [
                  { type: "text", key: "title", label: "Title", placeholder: "e.g. How we met", required: true },
                  { type: "year", key: "date", label: "Year", required: true },
                  { type: "textarea", key: "place", label: "Note", placeholder: "A short story note…", required: false },
                ],
              },
              ({ values }) => addLoveStoryItemFromForm(values)
            )}
            onRemoveItem={removeLoveStoryItem}
          />
        ) : null}

        {isSectionEnabled(enabled, "countdown") ? (
          <AureliaCountdown
            editing={editing}
            layout={content.countdownLayout}
            eventDateIso={content.eventDateIso}
            field={field}
            onLayoutChange={setCountdownLayout}
            onEventDateChange={(value) => commitEventDate(value, "wedding")}
            createdAt={draft.createdAt}
          />
        ) : null}

        {isSectionEnabled(enabled, "location") ? (
          <AureliaLocation
            editing={editing}
            layout={content.locationLayout}
            venueImageUrl={venueImageUrl}
            mapsUrl={resolveMapsUrl(content)}
            mapQuery={[content.venueName, content.addressFull, content.venueCity]
              .filter(Boolean)
              .join(", ")}
            field={field}
            onChangeImage={(file) => changeImage(file, "venue")}
            onLayoutChange={setLocationLayout}
          />
        ) : null}

        {isSectionEnabled(enabled, "dress") ? (
          <AureliaDress
            editing={editing}
            layout={content.storyLayout}
            colors={content.dressColors}
            field={field}
            onLayoutChange={setStoryLayout}
            onColorsChange={setDressColors}
          />
        ) : null}

        {isSectionEnabled(enabled, "final") ? (
          <AureliaFinal
            editing={editing}
            layout={content.footerLayout}
            imageUrl={finalImageUrl}
            field={field}
            onChangeImage={(file) => changeImage(file, "envelope")}
            onLayoutChange={setFooterLayout}
          />
        ) : null}

        {isSectionEnabled(enabled, "footer") ? (
          <AureliaFooter editing={editing} field={field} />
        ) : null}

        <InvitationShareButton
          draft={draft}
          editing={editing}
          hide={previewing || payOpen || sealed}
          tone="aurelia"
          onSave={(message) => commitText("shareMessage", message)}
        />
      </div>
    </main>
  );
}
