"use client";

import { useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import EditableField from "@/components/templates/EditableField";
import LayoutPicker, { normalizeLayoutId } from "@/components/templates/shared/LayoutPicker";
import { FlourishRule, Reveal } from "@/components/templates/botanical/BotanicalDecor";
import {
  BOTANICAL_GALLERY_LAYOUTS,
  type BotanicalGalleryLayout,
} from "@/components/templates/botanical/botanical-layouts";
import { GALLERY_ITEM_MAX, MAX_GALLERY_ITEMS } from "@/lib/content-limits";
import type { GalleryItem } from "@/lib/api";

const EMPTY_ITEM: GalleryItem = { eyebrow: "", title: "", caption: "", url: "", publicId: "" };

/** Mosaic columns repeat this pattern: one tall photo, a stack of two, a tall photo, a stack of two, a tall photo. */
const MOSAIC_PATTERN = ["tall", "stack", "tall", "stack", "tall"] as const;

/** Feature/pebble layouts give the first photo the hero slot; these classes place the next photos. */
const PEBBLE_SLOT_CLASS = [
  "is-hero",
  "is-couple",
  "is-rings",
  "is-lake",
  "is-bloom",
  "is-henna",
  "is-dusk",
];

/** The pebble layout only has explicit desktop positions for the first 7 photos. */
const PEBBLE_FULL_COUNT = PEBBLE_SLOT_CLASS.length;

type IndexedPhoto = { item: GalleryItem; index: number };

type MosaicColumn =
  | { kind: "tall"; photo: IndexedPhoto }
  | { kind: "stack"; photos: Array<IndexedPhoto & { className: string }> };

/** Groups photos into mosaic columns so only real photos take up space. */
function buildMosaicColumns(photos: GalleryItem[]): MosaicColumn[] {
  const columns: MosaicColumn[] = [];
  let cursor = 0;
  let pattern = 0;

  while (cursor < photos.length) {
    const kind = MOSAIC_PATTERN[pattern % MOSAIC_PATTERN.length];

    if (kind === "tall") {
      columns.push({ kind: "tall", photo: { item: photos[cursor], index: cursor } });
      cursor += 1;
    } else {
      const stack: Array<IndexedPhoto & { className: string }> = [];
      for (let slot = 0; slot < 2 && cursor < photos.length; slot += 1) {
        stack.push({
          item: photos[cursor],
          index: cursor,
          className: slot === 0 ? "bs-gal-stack-top" : "bs-gal-stack-bottom",
        });
        cursor += 1;
      }
      columns.push({ kind: "stack", photos: stack });
    }

    pattern += 1;
  }

  return columns;
}

function stopMetaClick(event: MouseEvent) {
  event.stopPropagation();
}

function GalleryDiamond() {
  return <span className="bs-gal-diamond" aria-hidden="true" />;
}

export default function BotanicalGallery({
  items,
  layout,
  editing,
  field,
  onLayoutChange,
  onCommitItem,
  onAddItem,
  onRemoveItem,
  onChangeImage,
}: {
  items: GalleryItem[];
  layout?: string;
  editing: boolean;
  field: (key: string, className?: string, multiline?: boolean) => ReactNode;
  onLayoutChange: (layout: BotanicalGalleryLayout) => void;
  onCommitItem: (index: number, key: "eyebrow" | "title" | "caption", value: string) => void;
  onAddItem: () => void;
  onRemoveItem: (index: number) => void;
  onChangeImage: (index: number, file: File) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const [uploadIndex, setUploadIndex] = useState(0);
  const [stripPage, setStripPage] = useState(0);
  const activeLayout = normalizeLayoutId(layout, BOTANICAL_GALLERY_LAYOUTS, "mosaic-five");
  const photos = items.length ? items : [];
  // Only real photos are rendered. While editing an empty gallery, one placeholder keeps it clickable.
  const visible = photos.length ? photos : editing ? [EMPTY_ITEM] : [];
  const mosaicColumns = buildMosaicColumns(visible);
  const pebbleIsFull = visible.length >= PEBBLE_FULL_COUNT;

  function openPhoto(index: number) {
    if (editing) {
      setUploadIndex(index);
      fileInputRef.current?.click();
    }
  }

  function stripStep() {
    const el = stripRef.current;
    const card = el?.querySelector<HTMLElement>(".bs-gal-tile");
    if (!el || !card) return 0;
    const styles = window.getComputedStyle(el);
    const gap = Number.parseFloat(styles.columnGap || styles.gap || "16") || 16;
    return card.offsetWidth + gap;
  }

  function scrollStrip(direction: -1 | 1) {
    const el = stripRef.current;
    const step = stripStep();
    if (!el || !step) return;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  function onStripScroll() {
    const el = stripRef.current;
    const step = stripStep();
    if (!el || !step) return;
    setStripPage(Math.round(el.scrollLeft / step));
  }

  const tileProps = {
    editing,
    onOpen: openPhoto,
    onCommitItem,
    onRemoveItem,
    canRemove: photos.length > 1,
  };

  return (
    <section className="bs-gallery" id="gallery" data-layout={activeLayout} aria-label="Photo gallery">
      {editing ? (
        <LayoutPicker
          options={BOTANICAL_GALLERY_LAYOUTS}
          value={activeLayout}
          onChange={onLayoutChange}
          section="Gallery"
          className="bs-layout-picker"
        />
      ) : null}

      <div className="bs-gallery-head">
        <Reveal>
          <FlourishRule>
            <h2 className="bs-section-eyebrow">{field("galleryEyebrow", "bs-section-eyebrow")}</h2>
          </FlourishRule>
        </Reveal>
        <p className="bs-gallery-lead">{field("galleryIntro", "bs-gallery-lead", true)}</p>
      </div>

      {activeLayout === "mosaic-five" ? (
        <div
          className="bs-gallery-mosaic"
          style={{ ["--bs-mosaic-cols" as string]: Math.min(5, mosaicColumns.length) } as CSSProperties}
        >
          {mosaicColumns.map((column, columnIndex) =>
            column.kind === "tall" ? (
              <GalleryCell
                key={`mosaic-col-${columnIndex}`}
                item={column.photo.item}
                index={column.photo.index}
                className="bs-gal-tall"
                {...tileProps}
              />
            ) : (
              <div className="bs-gal-stack" key={`mosaic-col-${columnIndex}`}>
                {column.photos.map((photo) => (
                  <GalleryCell
                    key={`mosaic-${photo.index}`}
                    item={photo.item}
                    index={photo.index}
                    className={photo.className}
                    {...tileProps}
                  />
                ))}
              </div>
            )
          )}
        </div>
      ) : null}

      {activeLayout === "even-grid" ? (
        <div className="bs-gal-even">
          {visible.map((item, index) => (
            <GalleryTile key={`even-${index}`} item={item} index={index} caption="below" {...tileProps} />
          ))}
        </div>
      ) : null}

      {activeLayout === "feature-board" ? (
        <div className={`bs-gal-feature${visible.length <= 1 ? " is-solo" : ""}`}>
          {visible[0] ? (
            <GalleryTile
              item={visible[0]}
              index={0}
              caption="overlay"
              className="bs-gal-feature-hero"
              {...tileProps}
            />
          ) : null}
          {visible.length > 1 ? (
            <div className="bs-gal-feature-grid">
              {visible.slice(1).map((item, offset) => (
                <GalleryTile
                  key={`feat-${offset + 1}`}
                  item={item}
                  index={offset + 1}
                  caption="below"
                  {...tileProps}
                />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {activeLayout === "film-strip" ? (
        <div className="bs-gal-strip-stage">
          <button
            type="button"
            className="bs-gal-arrow is-prev"
            aria-label="Previous photos"
            onClick={() => scrollStrip(-1)}
          >
            ‹
          </button>
          <div className="bs-gal-strip" ref={stripRef} onScroll={onStripScroll}>
            {visible.map((item, index) => (
              <GalleryTile
                key={`strip-${index}`}
                item={item}
                index={index}
                caption="below"
                diamond
                className="bs-gal-strip-card"
                {...tileProps}
              />
            ))}
          </div>
          <button
            type="button"
            className="bs-gal-arrow is-next"
            aria-label="Next photos"
            onClick={() => scrollStrip(1)}
          >
            ›
          </button>
          {visible.length > 1 ? (
            <div className="bs-gal-dots" role="tablist" aria-label="Gallery pages">
              {visible.map((_, index) => (
                <button
                  key={`dot-${index}`}
                  type="button"
                  className={`bs-gal-dot${index === stripPage ? " is-active" : ""}`}
                  aria-label={`Show photo ${index + 1}`}
                  aria-current={index === stripPage ? "true" : undefined}
                  onClick={() => {
                    const el = stripRef.current;
                    const step = stripStep();
                    if (!el || !step) return;
                    el.scrollTo({ left: index * step, behavior: "smooth" });
                  }}
                />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {activeLayout === "pebble-mosaic" ? (
        <div className={`bs-gal-pebbles ${pebbleIsFull ? "is-full" : "is-compact"}`}>
          {visible.map((item, index) => (
            <GalleryTile
              key={`pebble-${index}`}
              item={item}
              index={index}
              caption={index === 0 ? "both" : "below"}
              diamond={index === 0}
              className={PEBBLE_SLOT_CLASS[index] ?? ""}
              {...tileProps}
            />
          ))}
        </div>
      ) : null}

      {editing && photos.length < MAX_GALLERY_ITEMS ? (
        <button type="button" className="bs-add-btn" onClick={onAddItem}>
          Add gallery photo →
        </button>
      ) : null}

      {editing ? (
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onChangeImage(uploadIndex, file);
            event.target.value = "";
          }}
        />
      ) : null}
    </section>
  );
}

function GalleryCell({
  item,
  index,
  className,
  editing,
  onOpen,
  onCommitItem,
  onRemoveItem,
  canRemove,
}: {
  item: GalleryItem;
  index: number;
  className: string;
  editing: boolean;
  onOpen: (index: number) => void;
  onCommitItem: (index: number, key: "eyebrow" | "title" | "caption", value: string) => void;
  onRemoveItem: (index: number) => void;
  canRemove: boolean;
}) {
  const empty = !item.url && !item.title;
  return (
    <div
      className={`bs-gal-cell ${className}${empty && !editing ? " is-empty" : ""}`}
      role="button"
      tabIndex={0}
      aria-label={editing ? `Change gallery photo ${index + 1}` : item.title || `Gallery ${index + 1}`}
      onClick={() => onOpen(index)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(index);
        }
      }}
    >
      {item.url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.url} alt={item.title || `Gallery ${index + 1}`} />
      ) : (
        <span className="bs-photo-placeholder">Add photo</span>
      )}
      {editing ? (
        <div className="bs-gal-edit" onClick={stopMetaClick} onPointerDown={stopMetaClick}>
          <EditableField
            value={item.title}
            editable
            className="bs-gal-edit-title"
            maxLength={GALLERY_ITEM_MAX.title}
            onCommit={(value) => onCommitItem(index, "title", value)}
          />
          {canRemove ? (
            <button type="button" className="bs-item-remove" onClick={() => onRemoveItem(index)}>
              Remove
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function GalleryTile({
  item,
  index,
  className = "",
  caption,
  diamond = false,
  editing,
  onOpen,
  onCommitItem,
  onRemoveItem,
  canRemove,
}: {
  item: GalleryItem;
  index: number;
  className?: string;
  caption: "below" | "overlay" | "both";
  diamond?: boolean;
  editing: boolean;
  onOpen: (index: number) => void;
  onCommitItem: (index: number, key: "eyebrow" | "title" | "caption", value: string) => void;
  onRemoveItem: (index: number) => void;
  canRemove: boolean;
}) {
  const empty = !item.url && !item.title && !item.eyebrow;
  const showOverlay = caption === "overlay" || caption === "both";
  const showBelow = caption === "below" || caption === "both";

  return (
    <figure className={`bs-gal-tile ${className}${empty && !editing ? " is-empty" : ""}`.trim()}>
      <div
        className="bs-gal-shot"
        role="button"
        tabIndex={0}
        aria-label={editing ? `Change gallery photo ${index + 1}` : item.title || `Gallery ${index + 1}`}
        onClick={() => onOpen(index)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpen(index);
          }
        }}
      >
        {item.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.url} alt={item.title || `Gallery ${index + 1}`} />
        ) : (
          <span className="bs-photo-placeholder">Add photo</span>
        )}
        {showOverlay ? (
          <div className="bs-gal-overlay" onClick={stopMetaClick} onPointerDown={stopMetaClick}>
            <p className="bs-gal-kicker">
              {editing ? (
                <EditableField
                  value={item.eyebrow}
                  editable
                  className="bs-gal-kicker"
                  maxLength={GALLERY_ITEM_MAX.eyebrow}
                  onCommit={(value) => onCommitItem(index, "eyebrow", value)}
                />
              ) : (
                item.eyebrow
              )}
            </p>
            <div className="bs-gal-overlay-row">
              <p className="bs-gal-overlay-title">
                {editing ? (
                  <EditableField
                    value={item.title}
                    editable
                    className="bs-gal-overlay-title"
                    maxLength={GALLERY_ITEM_MAX.title}
                    onCommit={(value) => onCommitItem(index, "title", value)}
                  />
                ) : (
                  item.title
                )}
              </p>
              <span className="bs-gal-go" aria-hidden="true">
                →
              </span>
            </div>
          </div>
        ) : null}
      </div>
      {showBelow ? (
        <figcaption className="bs-gal-name" onClick={stopMetaClick} onPointerDown={stopMetaClick}>
          {editing ? (
            <EditableField
              value={item.title}
              editable
              className="bs-gal-name"
              maxLength={GALLERY_ITEM_MAX.title}
              onCommit={(value) => onCommitItem(index, "title", value)}
            />
          ) : (
            item.title
          )}
          {diamond ? <GalleryDiamond /> : null}
          {editing && canRemove ? (
            <button type="button" className="bs-item-remove" onClick={() => onRemoveItem(index)}>
              Remove
            </button>
          ) : null}
        </figcaption>
      ) : editing && canRemove ? (
        <button
          type="button"
          className="bs-item-remove"
          onClick={(event) => {
            event.stopPropagation();
            onRemoveItem(index);
          }}
        >
          Remove
        </button>
      ) : null}
    </figure>
  );
}
