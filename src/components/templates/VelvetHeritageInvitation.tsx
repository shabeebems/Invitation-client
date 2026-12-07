"use client";

import { useCallback, useMemo, useState } from "react";
import "@/styles/templates/velvet-heritage.css";
import { useInvitationEditor } from "@/components/templates/useInvitationEditor";
import InvitationMusicPlayer, {
  startInvitationMusic,
} from "@/components/templates/shared/invitationMusic";
import VelvetOpening from "@/components/templates/velvet/VelvetOpening";
import VelvetHero from "@/components/templates/velvet/VelvetHero";
import VelvetCountdown from "@/components/templates/velvet/VelvetCountdown";
import VelvetGallery from "@/components/templates/velvet/VelvetGallery";
import VelvetStory from "@/components/templates/velvet/VelvetStory";
import VelvetLocation from "@/components/templates/velvet/VelvetLocation";
import VelvetFooter from "@/components/templates/velvet/VelvetFooter";
import {
  SiteAmbiance,
  normalizeAmbianceEffect as normalizeRoyalAmbiance,
} from "@/components/templates/royal/AmbianceEffects";
import { normalizeAmbianceEffect } from "@/lib/template-ambiance";
import { isSectionEnabled, resolveEnabledSections } from "@/lib/template-sections";
import { type InvitationTemplate, imageUrl } from "@/lib/api";
import { buildWeddingShareMessage } from "@/lib/share-message";
import { useShareMessage } from "@/components/templates/shared/useShareMessage";
import { useAddItemModal } from "@/components/templates/shared/useAddItemModal";

const SHARE_OPTIONS = { occasion: "wedding", closing: "We would be honored to have you with us." };

export default function VelvetHeritageInvitation({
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
    previewing,
    payOpen,
    field,
    commitText,
    commitEventDate,
    changeImage,
    commitLoveStoryItem,
    addLoveStoryItem,
    removeLoveStoryItem,
    changeLoveStoryImage,
    changeGalleryImage,
    commitGalleryItem,
    removeGalleryItem,
    setGalleryLayout,
    setCountdownLayout,
    setHeroLayout,
    setLoveStoryLayout,
    setLocationLayout,
    setFooterLayout,
    chrome,
    leaveModal,
  } = useInvitationEditor({
    template,
    editable,
    sectionFamily: "velvet",
  });
  const hideShare = previewing || payOpen;

  const heroImageUrl = imageUrl(draft.images, "hero");
  const venueImageUrl = imageUrl(draft.images, "venue") || imageUrl(draft.images, "story");
  const coupleLine = [content.groomName, content.brideName].filter(Boolean).join(" & ") || "Arjun & Meera";
  const openingDate = [content.weekday, [content.day, content.monthYear].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(" · ");
  const share = useShareMessage({
    draft,
    builtMessage: buildWeddingShareMessage(content, SHARE_OPTIONS),
    editing,
    onSave: (message) => commitText("shareMessage", message),
  });
  // Persist via velvet catalog; SiteAmbiance reuses the royal particle renderer.
  const ambianceEffect = normalizeRoyalAmbiance(
    normalizeAmbianceEffect(content.ambianceEffect, "velvet")
  );
  const enabled = useMemo(
    () => resolveEnabledSections("velvet", content.enabledSections),
    [content.enabledSections]
  );
  const mapsUrl = content.mapsUrl || content.googleMapsUrl || "";
  const venueName = content.venueName || "Venue";
  const themeTitle =
    draft.selectedThemeTitle ||
    draft.themes?.find((theme) => theme.id === draft.selectedThemeId)?.title ||
    "";
  const themeClass = /emerald/i.test(themeTitle) ? " palette-emerald" : " palette-burgundy";

  const [openAddModal, addItemModal] = useAddItemModal();

  return (
    <main
      className={`velvet-heritage relative${themeClass}${editable ? " is-editing" : ""}${
        sealed ? " is-sealed" : ""
      }`}
    >
      {sealed ? null : chrome}
      {leaveModal}
      {addItemModal}
      <InvitationMusicPlayer
        url={content.selectedSongUrl}
        title={content.selectedSongTitle}
      />

      <VelvetOpening
        tagline={field("envelopeTagline", "vh-cap-title vh-intro-tagline")}
        scriptLine={field("openHint", "vh-script vh-intro-script")}
        coupleLine={coupleLine}
        dateLine={openingDate}
        placeLine={[content.venueName, content.venueCity].filter(Boolean).join(" · ")}
        onCoverChange={onCoverChange}
        onOpenStart={startInvitationMusic}
      />

      <div className="vh-site" aria-hidden={sealed || undefined} inert={sealed || undefined}>
        <SiteAmbiance effect={ambianceEffect} />

        {isSectionEnabled(enabled, "hero") ? (
          <VelvetHero
            editing={editing}
            heroImageUrl={heroImageUrl}
            layout={content.heroLayout}
            field={field}
            onChangeImage={(file) => changeImage(file, "hero")}
            onLayoutChange={setHeroLayout}
          />
        ) : null}

        {isSectionEnabled(enabled, "countdown") ? (
          <VelvetCountdown
            eventDateIso={content.eventDateIso || "2027-02-20T11:00:00+05:30"}
            layout={content.countdownLayout}
            editing={editing}
            field={field}
            onLayoutChange={setCountdownLayout}
            onEventDateChange={(value) => commitEventDate(value, "wedding")}
          />
        ) : null}

        {isSectionEnabled(enabled, "gallery") ? (
          <VelvetGallery
            items={content.galleryItems || []}
            layout={content.galleryLayout}
            editing={editing}
            field={field}
            onLayoutChange={setGalleryLayout}
            onCommitItem={commitGalleryItem}
            onRemoveItem={removeGalleryItem}
            onChangeImage={changeGalleryImage}
          />
        ) : null}

        {isSectionEnabled(enabled, "story") ? (
          <VelvetStory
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
                  { type: "text", key: "date", label: "Date / Year", placeholder: "e.g. 2023", required: false },
                  { type: "text", key: "place", label: "Place / Note", placeholder: "e.g. Coffee shop", required: false },
                  { type: "image", key: "image", label: "Photo", optional: true },
                ],
              },
              ({ values, imageFile }) => {
                addLoveStoryItem();
                const newIndex = (content.loveStoryItems || []).length;
                if (values.title) commitLoveStoryItem(newIndex, "title", values.title);
                if (values.date) commitLoveStoryItem(newIndex, "date", values.date);
                if (values.place) commitLoveStoryItem(newIndex, "place", values.place);
                if (imageFile) changeLoveStoryImage(newIndex, imageFile);
              }
            )}
            onRemoveItem={removeLoveStoryItem}
            onChangeImage={changeLoveStoryImage}
          />
        ) : null}

        {isSectionEnabled(enabled, "location") ? (
          <VelvetLocation
            layout={content.locationLayout}
            editing={editing}
            venueName={venueName}
            mapsUrl={mapsUrl}
            venueImageUrl={venueImageUrl}
            directionsLabel={content.getDirectionsLabel || "Get Directions →"}
            field={field}
            onLayoutChange={setLocationLayout}
            onChangeVenueImage={(file) => changeImage(file, "venue")}
          />
        ) : null}

        {isSectionEnabled(enabled, "footer") ? (
          <VelvetFooter
            layout={content.footerLayout}
            editing={editing}
            field={field}
            onLayoutChange={setFooterLayout}
          />
        ) : null}

        <a
          className={`vh-share vh-cap-title${editable ? " is-editing" : ""}${hideShare ? " is-hidden" : ""}`}
          href={share.href}
          onClick={share.onClick}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={share.label}
          aria-hidden={hideShare}
          tabIndex={hideShare ? -1 : undefined}
        >
          Share
        </a>
        {share.modal}
        {share.blockedNote}
      </div>
    </main>
  );
}
