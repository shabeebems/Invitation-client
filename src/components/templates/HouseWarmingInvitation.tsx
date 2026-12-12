"use client";

import { useCallback, useEffect, useState } from "react";
import "@/styles/templates/house-warming.css";
import HouseHero from "@/components/templates/house/HouseHero";
import HouseCountdown from "@/components/templates/house/HouseCountdown";
import HouseFooter from "@/components/templates/house/HouseFooter";
import HouseLocation from "@/components/templates/house/HouseLocation";
import HouseOpening from "@/components/templates/house/HouseOpening";
import HouseSchedule from "@/components/templates/house/HouseSchedule";
import HouseGallery from "@/components/templates/house/HouseGallery";
import HouseAmbiance from "@/components/templates/house/HouseAmbiance";
import { useInvitationEditor } from "@/components/templates/useInvitationEditor";
import InvitationMusicPlayer, {
  startInvitationMusic,
} from "@/components/templates/shared/invitationMusic";
import { normalizeAmbianceEffect } from "@/lib/template-ambiance";
import {
  type InvitationTemplate,
  type ProgramItem,
  imageUrl,
} from "@/lib/api";
import {
  MAX_PROGRAM_ITEMS,
  PROGRAM_ITEM_MAX,
  clampText,
} from "@/lib/content-limits";
import { resolveMapsUrl } from "@/lib/maps-href";
import InvitationShareButton from "@/components/templates/shared/InvitationShareButton";
import { useAddItemModal } from "@/components/templates/shared/useAddItemModal";
import { isSectionEnabled, resolveEnabledSections } from "@/lib/template-sections";

export default function HouseWarmingInvitation({
  template,
  editable = false,
}: {
  template: InvitationTemplate;
  editable?: boolean;
}) {
  const {
    draft,
    setDraft,
    content,
    editing,
    previewing,
    payOpen,
    persist,
    field,
    commitText,
    commitEventDate,
    themeTitle,
    chrome,
    leaveModal,
    changeImage,
    setCountdownLayout,
    setProgramLayout,
    setGalleryLayout,
    setLocationLayout,
    changeGalleryImage,
    commitGalleryItem,
    addGalleryItemFromForm,
    removeGalleryItem,
  } = useInvitationEditor({
    template,
    editable,
    sectionFamily: "house",
  });
  const ambianceEffect = normalizeAmbianceEffect(content.ambianceEffect, "house");
  const [opened, setOpened] = useState(false);
  const [openingKey, setOpeningKey] = useState(0);
  const onCoverChange = useCallback((covering: boolean) => setOpened(!covering), []);
  const heroSrc = imageUrl(draft.images, "hero");

  const program = content.programItems || [];

  const [openAddModal, addItemModal] = useAddItemModal();

  useEffect(() => {
    if (opened) return;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    const prevHtmlHeight = document.documentElement.style.height;
    const prevBodyHeight = document.body.style.height;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.documentElement.style.height = "100%";
    document.body.style.height = "100%";
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
      document.documentElement.style.height = prevHtmlHeight;
      document.body.style.height = prevBodyHeight;
    };
  }, [opened]);

  function commitProgram(index: number, key: keyof ProgramItem, value: string) {
    const safeValue = clampText(value, PROGRAM_ITEM_MAX[key]);
    setDraft((prev) => {
      const current = prev.content.programItems || [];
      const nextItems = current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: safeValue } : item
      );
      const nextContent = { ...prev.content, programItems: nextItems };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function addProgram() {
    openAddModal(
      {
        title: "Add Schedule Item",
        submitLabel: "Add Item",
        fields: [
          { type: "time", key: "time", label: "Time", required: true },
          { type: "text", key: "title", label: "Title", placeholder: "e.g. Welcome ceremony", required: true },
          { type: "textarea", key: "description", label: "Description", placeholder: "Add details here…", required: false },
        ],
      },
      ({ values }) => {
        setDraft((prev) => {
          const current = prev.content.programItems || [];
          if (current.length >= MAX_PROGRAM_ITEMS) return prev;
          const nextItems = [
            ...current,
            {
              time: values.time || "Time",
              title: values.title || "New program",
              description: values.description || "",
            },
          ];
          const nextContent = { ...prev.content, programItems: nextItems };
          void persist(nextContent);
          return { ...prev, content: nextContent };
        });
      }
    );
  }

  function removeProgram(index: number) {
    setDraft((prev) => {
      const current = prev.content.programItems || [];
      const nextItems = current.filter((_, itemIndex) => itemIndex !== index);
      const nextContent = { ...prev.content, programItems: nextItems };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  const themeClass = /sage/i.test(themeTitle) ? " palette-sage" : "";
  const enabled = resolveEnabledSections("house", content.enabledSections);
  const openingDate = [content.weekday, [content.day, content.monthYear].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(" · ");

  return (
    <main className={`house-warming relative${themeClass}${opened ? "" : " is-sealed"}`}>
      {opened ? chrome : null}
      {leaveModal}
      {addItemModal}
      <InvitationMusicPlayer
        url={content.selectedSongUrl}
        title={content.selectedSongTitle}
      />
      <HouseOpening
        key={openingKey}
        bismillah={field("bismillah")}
        tagline={field("envelopeTagline", "uppercase")}
        houseName={draft.name || content.houseName || ""}
        dateLine={openingDate || undefined}
        skipLabel={field("skipLabel")}
        onCoverChange={onCoverChange}
        onOpenStart={startInvitationMusic}
      />

      {opened ? (
        <>
          <HouseAmbiance effect={ambianceEffect} />

          {isSectionEnabled(enabled, "hero") ? (
            <HouseHero
              field={field}
              editing={editing}
              heroSrc={heroSrc}
              houseName={content.houseName || ""}
              onChangeHeroImage={(file) => changeImage(file, "hero")}
            />
          ) : null}

          {isSectionEnabled(enabled, "countdown") ? (
            <HouseCountdown
              field={field}
              editing={editing}
              eventDateIso={content.eventDateIso || ""}
              weekday={content.weekday}
              day={content.day}
              monthYear={content.monthYear}
              time={content.time}
              layout={content.countdownLayout}
              onLayoutChange={setCountdownLayout}
              onEventDateChange={(value) => {
                commitEventDate(value, "house");
              }}
              createdAt={draft.createdAt}
            />
          ) : null}

          {isSectionEnabled(enabled, "schedule") ? (
            <HouseSchedule
              field={field}
              editing={editing}
              layout={content.programLayout}
              onLayoutChange={setProgramLayout}
              program={program}
              onCommitProgram={commitProgram}
              onRemoveProgram={removeProgram}
              onAddProgram={addProgram}
            />
          ) : null}

          {isSectionEnabled(enabled, "gallery") ? (
            <HouseGallery
              field={field}
              editing={editing}
              layout={content.galleryLayout}
              items={content.galleryItems || []}
              onLayoutChange={setGalleryLayout}
              onChangeImage={changeGalleryImage}
              onCommitItem={commitGalleryItem}
              onAddItem={() => openAddModal(
                {
                  title: "Add Photo",
                  submitLabel: "Add Photo",
                  fields: [
                    { type: "image", key: "image", label: "Photo" },
                    { type: "text", key: "title", label: "Title", placeholder: "e.g. Garden Party", required: true },
                    { type: "text", key: "caption", label: "Caption", placeholder: "A short description…", required: false },
                  ],
                },
                ({ values, imageFile }) =>
                  addGalleryItemFromForm(values, imageFile)
              )}
              onRemoveItem={removeGalleryItem}
            />
          ) : null}

          {isSectionEnabled(enabled, "location") ? (
            <HouseLocation
              field={field}
              editing={editing}
              layout={content.locationLayout}
              onLayoutChange={setLocationLayout}
              googleMapsUrl={resolveMapsUrl(content)}
              addressFull={content.addressFull}
            />
          ) : null}

          {isSectionEnabled(enabled, "footer") ? (
            <HouseFooter
              editable={editable}
              field={field}
              onReplay={() => {
                setOpened(false);
                setOpeningKey((key) => key + 1);
              }}
            />
          ) : null}

          <InvitationShareButton
            draft={draft}
            editing={editing}
            hide={previewing || payOpen}
            tone="house"
            iconOnly
            onSave={(message) => commitText("shareMessage", message)}
          />
        </>
      ) : null}
    </main>
  );
}
