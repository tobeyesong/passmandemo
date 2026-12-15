/** @format */

import React from "react";
import { useDeleteNoteMutation } from "../../hooks/useNotes";
import DeleteEntryModal from "./DeleteEntryModal";

const DeleteNoteModal = () => {
  const mutation = useDeleteNoteMutation();
  return (
    <DeleteEntryModal
      mutation={mutation}
      title='Delete Note'
      content='This removes the note and its contents from the shared demo.'
      fallback='/notes'
    />
  );
};

export default DeleteNoteModal;
