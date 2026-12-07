"use client";

import { useState } from "react";
import AddItemModal, {
  type AddItemModalConfig,
  type AddItemResult,
} from "./AddItemModal";

type SubmitHandler = (result: AddItemResult) => void | Promise<void>;

/** Returns [openModal(config, onSubmit), ModalNode] */
export function useAddItemModal(): [
  (config: AddItemModalConfig, onSubmit: SubmitHandler) => void,
  React.ReactNode,
] {
  const [state, setState] = useState<{
    open: boolean;
    config: AddItemModalConfig;
    handler: SubmitHandler;
  } | null>(null);

  function openModal(config: AddItemModalConfig, onSubmit: SubmitHandler) {
    setState({ open: true, config, handler: onSubmit });
  }

  function handleCancel() {
    setState(null);
  }

  async function handleSubmit(result: AddItemResult) {
    if (!state) return;
    await state.handler(result);
    setState(null);
  }

  const node = state ? (
    <AddItemModal
      open={state.open}
      config={state.config}
      onCancel={handleCancel}
      onSubmit={handleSubmit}
    />
  ) : null;

  return [openModal, node];
}
