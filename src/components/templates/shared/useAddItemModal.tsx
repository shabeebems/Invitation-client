"use client";

import { useState, type ReactNode } from "react";
import AddItemModal, {
  type AddItemModalConfig,
  type AddItemResult,
} from "./AddItemModal";

type SubmitHandler = (result: AddItemResult) => void | Promise<void>;

/** Returns [openModal(config, onSubmit), ModalNode] */
export function useAddItemModal(): [
  (config: AddItemModalConfig, onSubmit: SubmitHandler) => void,
  ReactNode,
] {
  const [state, setState] = useState<{
    config: AddItemModalConfig;
    handler: SubmitHandler;
  } | null>(null);

  function openModal(config: AddItemModalConfig, onSubmit: SubmitHandler) {
    setState({ config, handler: onSubmit });
  }

  const node = state ? (
    <AddItemModal
      open
      config={state.config}
      onCancel={() => setState(null)}
      onSubmit={async (result) => {
        await state.handler(result);
        setState(null);
      }}
    />
  ) : null;

  return [openModal, node];
}
