"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import BrandLoader from "@/components/brand/BrandLoader";
import { installHideBrokenInvitationImages } from "@/components/templates/shared/hideBrokenImages";
import type { InvitationTemplate } from "@/lib/api";
import "@/components/templates/shared/invite-images.css";

type ViewProps = {
  template: InvitationTemplate;
  editable?: boolean;
};

const chunkFallback = () => <BrandLoader label="Opening invitation…" />;

const HouseWarmingInvitation = dynamic(() => import("@/components/templates/HouseWarmingInvitation"), {
  loading: chunkFallback,
});
const VelvetHeritageInvitation = dynamic(() => import("@/components/templates/VelvetHeritageInvitation"), {
  loading: chunkFallback,
});
const BotanicalScriptInvitation = dynamic(() => import("@/components/templates/BotanicalScriptInvitation"), {
  loading: chunkFallback,
});
const RoyalRubyInvitation = dynamic(() => import("@/components/templates/RoyalRubyInvitation"), {
  loading: chunkFallback,
});
const AureliaNocturneInvitation = dynamic(() => import("@/components/templates/AureliaNocturneInvitation"), {
  loading: chunkFallback,
});
const CreamEditorialInvitation = dynamic(() => import("@/components/templates/CreamEditorialInvitation"), {
  loading: chunkFallback,
});
const RoyalReceptionInvitation = dynamic(() => import("@/components/templates/RoyalReceptionInvitation"), {
  loading: chunkFallback,
});

function slugOf(template: InvitationTemplate) {
  return `${template.slug || ""} ${template.templateSlug || ""}`;
}

function matches(template: InvitationTemplate, pattern: RegExp) {
  return pattern.test(slugOf(template));
}

export default function InvitationView({ template, editable = false }: ViewProps) {
  useEffect(() => installHideBrokenInvitationImages(), []);

  const props = { template, editable };

  let body = <RoyalReceptionInvitation {...props} />;

  if (matches(template, /sandalwood-terrace/i) || /house\s*warm/i.test(template.categoryName || "")) {
    body = <HouseWarmingInvitation {...props} />;
  } else if (matches(template, /velvet-heritage|velvet/i)) {
    body = <VelvetHeritageInvitation {...props} />;
  } else if (matches(template, /botanical-script|botanical/i)) {
    body = <BotanicalScriptInvitation {...props} />;
  } else if (matches(template, /royal-ruby|ruby/i)) {
    body = <RoyalRubyInvitation {...props} />;
  } else if (matches(template, /aurelia-nocturne|aurelia/i)) {
    body = <AureliaNocturneInvitation {...props} />;
  } else if (matches(template, /cream-editorial|cream/i)) {
    body = <CreamEditorialInvitation {...props} />;
  }

  return <div data-invite-root>{body}</div>;
}
