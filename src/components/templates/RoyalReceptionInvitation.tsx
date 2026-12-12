"use client";

import { useCallback, useMemo, useState } from "react";
import "@/styles/templates/royal-reception.css";
import { useInvitationEditor } from "@/components/templates/useInvitationEditor";
import InvitationMusicPlayer, {
  startInvitationMusic,
} from "@/components/templates/shared/invitationMusic";
import RoyalReceptionOpening from "@/components/templates/royal/RoyalReceptionOpening";
import RoyalNav from "@/components/templates/royal/RoyalNav";
import RoyalHero from "@/components/templates/royal/RoyalHero";
import RoyalCountdown from "@/components/templates/royal/RoyalCountdown";
import RoyalMeetCouple from "@/components/templates/royal/RoyalMeetCouple";
import RoyalLoveStory from "@/components/templates/royal/RoyalLoveStory";
import RoyalGallery from "@/components/templates/royal/RoyalGallery";
import RoyalLocation from "@/components/templates/royal/RoyalLocation";
import RoyalFooter from "@/components/templates/royal/RoyalFooter";
import { normalizeAmbianceEffect, SiteAmbiance } from "@/components/templates/royal/AmbianceEffects";
import { isSectionEnabled, resolveEnabledSections } from "@/lib/template-sections";
import { type InvitationTemplate, imageUrl } from "@/lib/api";
import { resolveMapsUrl } from "@/lib/maps-href";
import InvitationShareButton from "@/components/templates/shared/InvitationShareButton";
import { useAddItemModal } from "@/components/templates/shared/useAddItemModal";
import { formatMonthYear } from "@/components/templates/shared/addItemFormat";

export default function RoyalReceptionInvitation({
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
    addLoveStoryItemFromForm,
    removeLoveStoryItem,
    changeLoveStoryImage,
    changeGalleryImage,
    commitGalleryItem,
    addGalleryItemFromForm,
    removeGalleryItem,
    setGalleryLayout,
    setCountdownLayout,
    setMeetCoupleLayout,
    setLoveStoryLayout,
    setLocationLayout,
    themeTitle,
    chrome,
    leaveModal,
  } = useInvitationEditor({
    template,
    editable,
    sectionFamily: "royal",
  });
  const hideShare = previewing || payOpen;

  const heroImageUrl = imageUrl(draft.images, "hero");
  const groomImageUrl = imageUrl(draft.images, "groom");
  const brideImageUrl = imageUrl(draft.images, "bride");
  const groomsInitial = (content.groomName || "").trim().charAt(0) || "I";
  const bridesInitial = (content.brideName || "").trim().charAt(0) || "A";
  const themeClass = /emerald/i.test(themeTitle) ? " palette-emerald" : " palette-velvet";
  const ambianceEffect = normalizeAmbianceEffect(content.ambianceEffect);
  const enabled = useMemo(
    () => resolveEnabledSections("royal", content.enabledSections),
    [content.enabledSections]
  );

  const [openAddModal, addItemModal] = useAddItemModal();

  return (
    <main
      className={`royal-invitation relative${themeClass}${editable ? " is-editing" : ""}${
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

      <RoyalReceptionOpening
        groomName={content.groomName || "Ibrahim"}
        brideName={content.brideName || "Aisha"}
        groomInitial={groomsInitial}
        brideInitial={bridesInitial}
        bismillah={field("bismillah", "rr-opening-bismillah-edit")}
        weekday={content.weekday}
        day={content.day}
        monthYear={content.monthYear}
        tagline={
          editable || content.envelopeTagline
            ? field("envelopeTagline", "rr-opening-tagline-edit")
            : "An invitation awaits"
        }
        openHint={content.openHint || "Tap the seal to open"}
        heroImageUrl={heroImageUrl || undefined}
        groomImageUrl={groomImageUrl || undefined}
        brideImageUrl={brideImageUrl || undefined}
        editable={editable}
        onCoverChange={onCoverChange}
        onOpenStart={startInvitationMusic}
      />

      <div className="rr-site" aria-hidden={sealed || undefined} inert={sealed || undefined}>
        <SiteAmbiance effect={ambianceEffect} />
        <RoyalNav groomInitial={groomsInitial} brideInitial={bridesInitial} />

        {isSectionEnabled(enabled, "hero") ? (
          <RoyalHero
            editing={editing}
            heroImageUrl={heroImageUrl}
            groomName={content.groomName || "Ibrahim"}
            brideName={content.brideName || "Aisha"}
            field={field}
            onChangeImage={(file) => changeImage(file, "hero")}
          />
              ) : null}

        {isSectionEnabled(enabled, "countdown") ? (
          <RoyalCountdown
            eventDateIso={content.eventDateIso || "2026-12-25T11:00:00+05:30"}
            weekday={content.weekday}
            day={content.day}
            monthYear={content.monthYear}
            time={content.time}
            layout={content.countdownLayout}
            editing={editing}
            field={field}
            onLayoutChange={setCountdownLayout}
            onEventDateChange={(value) => {
              commitEventDate(value, "wedding");
            }}
            createdAt={draft.createdAt}
          />
            ) : null}

        {isSectionEnabled(enabled, "couple") ? (
          <RoyalMeetCouple
            groomName={content.groomName || "Ibrahim"}
            brideName={content.brideName || "Aisha"}
            groomSrc={groomImageUrl}
            brideSrc={brideImageUrl}
            editing={editing}
            layout={content.meetCoupleLayout}
            onChangeImage={(slot, file) => changeImage(file, slot)}
            onLayoutChange={setMeetCoupleLayout}
            field={field}
          />
        ) : null}

        {isSectionEnabled(enabled, "story") ? (
          <RoyalLoveStory
            groomName={content.groomName || "Ibrahim"}
            brideName={content.brideName || "Aisha"}
            items={content.loveStoryItems || []}
            editing={editing}
            layout={content.loveStoryLayout}
            field={field}
            onCommitItem={commitLoveStoryItem}
            onAddItem={() => openAddModal(
              {
                title: "Add Love Story Chapter",
                submitLabel: "Add Chapter",
                fields: [
                  { type: "text", key: "title", label: "Title", placeholder: "e.g. How we met", required: true },
                  { type: "date", key: "eventDate", label: "Date", required: true },
                  { type: "text", key: "place", label: "Place", placeholder: "e.g. Coffee shop in Kozhikode", required: false },
                  { type: "image", key: "image", label: "Photo", optional: true },
                ],
              },
              ({ values, imageFile }) =>
                addLoveStoryItemFromForm(
                  {
                    title: values.title,
                    date: formatMonthYear(values.eventDate || ""),
                    place: values.place,
                  },
                  imageFile
                )
            )}
            onRemoveItem={removeLoveStoryItem}
            onChangeImage={changeLoveStoryImage}
            onLayoutChange={setLoveStoryLayout}
          />
        ) : null}

        {isSectionEnabled(enabled, "gallery") ? (
          <RoyalGallery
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
                  { type: "text", key: "eyebrow", label: "Tag", placeholder: "e.g. Reception", required: false },
                  { type: "text", key: "title", label: "Title", placeholder: "e.g. Garden ceremony", required: true },
                  { type: "text", key: "caption", label: "Caption", placeholder: "A short description…", required: false },
                ],
              },
              ({ values, imageFile }) =>
                addGalleryItemFromForm(values, imageFile)
            )}
            onRemoveItem={removeGalleryItem}
            onChangeImage={changeGalleryImage}
          />
        ) : null}

        {isSectionEnabled(enabled, "location") ? (
          <RoyalLocation
            venue={{
              label: content.venueLabel || "Venue",
              title: [content.venueName, content.venueHall].filter(Boolean).join(" — ") || "Grand Palace",
              address: [content.venueHall, content.venueCity].filter(Boolean).join(", ") || "Kozhikode",
              mapsUrl: resolveMapsUrl(content),
            }}
            editing={editing}
            layout={content.locationLayout}
            field={field}
            onLayoutChange={setLocationLayout}
          />
        ) : null}

        {isSectionEnabled(enabled, "footer") ? <RoyalFooter editable={editable} field={field} /> : null}

      <InvitationShareButton
        draft={draft}
        editing={editing}
        hide={hideShare}
        tone="royal"
        onSave={(message) => commitText("shareMessage", message)}
      />
      </div>
    </main>
  );
}
