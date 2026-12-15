/** @format */

import React from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import StandardModal from "./StandardModal";
import {
  modalDangerButtonClassName,
  modalDangerButtonStyle,
  modalSecondaryButtonClassName,
} from "./modalTheme";

const DeleteEntryModal = ({ title, content, fallback, mutation }) => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const closeTo = location.state?.backgroundLocation?.pathname || fallback;
  const close = () => navigate(closeTo);

  return (
    <StandardModal
      onClose={close}
      title={title}
      content={content}
      error={
        mutation.isError
          ? "Could not confirm deletion. Check the vault before trying again."
          : null
      }
      actions={
        <>
          <button
            type='button'
            className={modalSecondaryButtonClassName}
            onClick={close}>
            Cancel
          </button>
          <button
            type='button'
            disabled={mutation.isPending}
            className={modalDangerButtonClassName}
            style={modalDangerButtonStyle}
            onClick={() => mutation.mutate(id, { onSuccess: close })}>
            {mutation.isPending ? "Deleting..." : "Delete"}
          </button>
        </>
      }
    />
  );
};

export default DeleteEntryModal;
