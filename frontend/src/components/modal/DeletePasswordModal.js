/** @format */

import React from "react";
import { useDeletePasswordMutation } from "../../hooks/usePasswords";
import DeleteEntryModal from "./DeleteEntryModal";

const DeletePasswordModal = () => {
  const mutation = useDeletePasswordMutation();
  return (
    <DeleteEntryModal
      mutation={mutation}
      title='Delete Password'
      content='This removes the saved login and its attached notes from the shared demo.'
      fallback='/passwords'
    />
  );
};

export default DeletePasswordModal;
