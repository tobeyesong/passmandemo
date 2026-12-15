import test from "node:test";
import assert from "node:assert/strict";
import Note from "../models/noteModel.js";
import Password from "../models/passwordModel.js";
import { updateNote, deleteNote } from "./notesController.js";
import {
  getPasswords,
  updatePassword,
  deletePassword,
} from "./passwordsControllers.js";

const cases = [
  {
    model: Note,
    update: updateNote,
    remove: deleteNote,
    fields: { title: "Grocery list", caption: "Coffee" },
  },
  {
    model: Password,
    update: updatePassword,
    remove: deletePassword,
    fields: {
      url: "demo.example",
      username: "tester",
      sitePassword: "fixture-only",
    },
  },
];

for (const { model, update, remove, fields } of cases) {
  test(`${model.modelName} updates and deletions work with the database alone`, async (t) => {
    const record = {
      save: t.mock.fn(async function () {
        return this;
      }),
      deleteOne: t.mock.fn(async () => {}),
    };
    t.mock.method(model, "findById", async () => record);
    const req = { params: { id: "fixture" }, body: { values: fields } };
    const res = { json: t.mock.fn() };

    await update(req, res, assert.fail);
    assert.equal(record.save.mock.callCount(), 1);
    for (const [field, value] of Object.entries(fields)) {
      assert.equal(res.json.mock.calls[0].arguments[0][field], value);
    }

    await remove(req, res, assert.fail);
    assert.equal(record.deleteOne.mock.callCount(), 1);
    assert.deepEqual(res.json.mock.calls[1].arguments[0], {
      message: `${model.modelName} removed`,
    });
  });
}

test("the list query excludes password values before loading results", async (t) => {
  const rows = [{ _id: "seed", url: "demo.example" }];
  const find = t.mock.method(Password, "find", () => ({
    lean: async () => rows,
  }));
  const res = { json: t.mock.fn() };
  await getPasswords({}, res, assert.fail);
  assert.deepEqual(find.mock.calls[0].arguments, [{}, { sitePassword: 0 }]);
  assert.equal(res.json.mock.calls[0].arguments[0], rows);
});
