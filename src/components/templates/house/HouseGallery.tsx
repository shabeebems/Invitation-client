"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import EditableField from "@/components/templates/EditableField";
import LayoutPicker, { normalizeLayoutId } from "@/components/templates/shared/LayoutPicker";
import {
  HOUSE_GALLERY_LAYOUTS,
  type HouseGalleryLayout,
} from "@/components/templates/house/house-layouts";
import AddListButton from "@/components/templates/shared/AddListButton";
import type { GalleryItem } from "@/lib/api";
import { GALLERY_ITEM_MAX, MAX_GALLERY_ITEMS } from "@/lib/content-limits";

const CARD_TILTS = ["-2.2deg", "1.6deg", "-1.4deg", "2.1deg", "-1.8deg", "1.2deg"];

export default function HouseGallery({
  field,
  editing,
  layout,
  items,
  onLayoutChange,
  onChangeImage,
  onCommitItem,
  onAddItem,
  onRemoveItem,
}: {
  field: (key: string, className?: string, multiline?: boolean) => ReactNode;
  editing: boolean;
  layout?: string;
  items: GalleryItem[];
  onLayoutChange?: (layout: HouseGalleryLayout) => void;
  onChangeImage?: (index: number, file: File) => void;
  onCommitItem?: (index: number, key: "eyebrow" | "title" | "caption", value: string) => void;
  onAddItem?: () => void;
  onRemoveItem?: (index: number) => void;
}) {
  const activeLayout = normalizeLayoutId(layout, HOUSE_GALLERY_LAYOUTS, "courtyard-bento");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeUploadIndex = useRef<number>(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visibleItems = editing ? items : items.filter((item) => Boolean(item.url));

  useEffect(() => {
    if (lightboxIndex === null) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      } else if (event.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % Math.max(visibleItems.length, 1)
        );
      } else if (event.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + Math.max(visibleItems.length, 1)) % Math.max(visibleItems.length, 1)
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, visibleItems.length]);

  if (!editing && visibleItems.length === 0) {
    return null;
  }

  function triggerUpload(index: number) {
    if (!editing || !onChangeImage) return;
    activeUploadIndex.current = index;
    fileInputRef.current?.click();
  }

  function handleCardClick(index: number, hasUrl: boolean) {
    if (editing) {
      triggerUpload(index);
      return;
    }
    if (hasUrl) {
      setLightboxIndex(index);
    }
  }

  const showAdd = editing && Boolean(onAddItem);
  const activeLightbox =
    lightboxIndex !== null && visibleItems[lightboxIndex] ? visibleItems[lightboxIndex] : null;

  return (
    <section
      className="hw-gallery relative z-[2] mx-auto max-w-[1040px] px-5 py-16 md:py-24"
      id="gallery"
      data-layout={activeLayout}
    >
      <div className="mb-10 text-center">
        <p className="mb-2.5 text-[0.78rem] font-semibold tracking-[0.22em] text-[var(--color-terracotta)] uppercase">
          {field("galleryEyebrow")}
        </p>
        <h2 className="hw-font-serif mb-3 text-[clamp(1.9rem,4.5vw,2.75rem)] leading-[1.15] font-semibold text-[#221c18]">
          {field("galleryTitle")}
        </h2>
        <p className="mx-auto max-w-[540px] text-[0.95rem] leading-[1.6] text-[#796e65]">
          {field("galleryIntro", "", true)}
        </p>
      </div>

      {editing && onLayoutChange ? (
        <div className="mb-8 flex justify-center">
          <LayoutPicker
            options={HOUSE_GALLERY_LAYOUTS}
            value={activeLayout}
            onChange={onLayoutChange}
            section="Gallery"
          />
        </div>
      ) : null}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file && onChangeImage) {
            onChangeImage(activeUploadIndex.current, file);
          }
          event.target.value = "";
        }}
      />

      {visibleItems.length === 0 ? (
        <div className="hw-gal-empty">
          <p className="hw-font-serif text-[1.15rem] text-[#221c18]">
            No gallery photos yet
          </p>
          <p className="mt-1 text-[0.86rem] text-[#796e65]">
            Add glimpses of your home, veranda, courtyard, or family moments.
          </p>
          {showAdd && onAddItem ? (
            <AddListButton
              className="hw-gal-add-btn mt-4"
              label="+ Add Photo"
              count={items.length}
              max={MAX_GALLERY_ITEMS}
              onClick={onAddItem}
            />
          ) : null}
        </div>
      ) : (
        <div
          className={`hw-gal-stage is-${activeLayout}${visibleItems.length === 1 ? " is-single" : ""}`}
        >
          {visibleItems.map((item, index) => {
            const tilt = CARD_TILTS[index % CARD_TILTS.length];
            const indexLabel = String(index + 1).padStart(2, "0");
            const hasUrl = Boolean(item.url);

            return (
              <figure
                key={`hw-gal-${index}`}
                className={`hw-gal-card${index === 0 ? " is-lead" : ""}${editing ? " is-editing" : ""}`}
                style={{ ["--hw-tilt" as string]: tilt }}
              >
                {activeLayout === "postcard-fan" ? (
                  <span className="hw-gal-pin" aria-hidden="true" />
                ) : null}

                {activeLayout === "veranda-strip" ? (
                  <span className="hw-gal-index" aria-hidden="true">
                    {indexLabel}
                  </span>
                ) : null}

                <div
                  className="hw-gal-frame"
                  role="button"
                  tabIndex={0}
                  aria-label={
                    editing
                      ? `Upload or replace photo ${index + 1}`
                      : item.title || `View photo ${index + 1}`
                  }
                  onClick={() => handleCardClick(index, hasUrl)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      handleCardClick(index, hasUrl);
                    }
                  }}
                >
                  {hasUrl ? (
                    <img
                      src={item.url}
                      alt={item.title || item.caption || `Home photo ${index + 1}`}
                      loading="lazy"
                    />
                  ) : (
                    <div className="hw-gal-placeholder">
                      <span className="hw-gal-placeholder-icon" aria-hidden="true">
                        +
                      </span>
                      <span>Tap to add photo</span>
                    </div>
                  )}

                  {editing ? (
                    <span className="hw-gal-photo-badge">
                      {hasUrl ? "Change photo" : "Add photo"}
                    </span>
                  ) : null}
                </div>

                {editing && onRemoveItem ? (
                  <button
                    type="button"
                    className="hw-gal-remove-btn"
                    aria-label={`Remove photo ${index + 1}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      onRemoveItem(index);
                    }}
                  >
                    ×
                  </button>
                ) : null}

                {editing || item.title || item.caption ? (
                  <figcaption className="hw-gal-caption">
                    {editing ? (
                      <>
                        <EditableField
                          value={item.title || ""}
                          editable
                          maxLength={GALLERY_ITEM_MAX.title}
                          className="hw-gal-cap-title"
                          onCommit={(val) => onCommitItem?.(index, "title", val)}
                        />
                        <EditableField
                          value={item.caption || ""}
                          editable
                          maxLength={GALLERY_ITEM_MAX.caption}
                          className="hw-gal-cap-note"
                          onCommit={(val) => onCommitItem?.(index, "caption", val)}
                        />
                      </>
                    ) : (
                      <>
                        {item.title ? <span className="hw-gal-cap-title">{item.title}</span> : null}
                        {item.caption ? (
                          <span className="hw-gal-cap-note">{item.caption}</span>
                        ) : null}
                      </>
                    )}
                  </figcaption>
                ) : null}
              </figure>
            );
          })}
        </div>
      )}

      {showAdd && onAddItem && visibleItems.length > 0 ? (
        <div className="mt-7 flex justify-center">
          <AddListButton
            className="hw-gal-add-btn"
            label="+ Add Photo"
            count={items.length}
            max={MAX_GALLERY_ITEMS}
            onClick={onAddItem}
          />
        </div>
      ) : null}

      {activeLightbox ? (
        <div
          className="hw-gal-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery photo preview"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            className="hw-gal-lb-close"
            aria-label="Close preview"
            onClick={() => setLightboxIndex(null)}
          >
            ×
          </button>

          {visibleItems.length > 1 ? (
            <>
              <button
                type="button"
                className="hw-gal-lb-nav is-prev"
                aria-label="Previous photo"
                onClick={(event) => {
                  event.stopPropagation();
                  setLightboxIndex((prev) =>
                    prev === null
                      ? null
                      : (prev - 1 + visibleItems.length) % visibleItems.length
                  );
                }}
              >
                ‹
              </button>
              <button
                type="button"
                className="hw-gal-lb-nav is-next"
                aria-label="Next photo"
                onClick={(event) => {
                  event.stopPropagation();
                  setLightboxIndex((prev) =>
                    prev === null ? null : (prev + 1) % visibleItems.length
                  );
                }}
              >
                ›
              </button>
            </>
          ) : null}

          <div className="hw-gal-lb-body" onClick={(event) => event.stopPropagation()}>
            <img
              src={activeLightbox.url}
              alt={activeLightbox.title || activeLightbox.caption || "Home gallery photo"}
            />
            {activeLightbox.title || activeLightbox.caption ? (
              <div className="hw-gal-lb-meta">
                {activeLightbox.title ? (
                  <p className="hw-font-serif text-[1.15rem] text-[#fff6ea]">
                    {activeLightbox.title}
                  </p>
                ) : null}
                {activeLightbox.caption ? (
                  <p className="mt-0.5 text-[0.86rem] text-[#f5e7d5cc]">
                    {activeLightbox.caption}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
