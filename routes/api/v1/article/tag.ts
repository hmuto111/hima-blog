import { defineHandler } from "void";
import { listTags } from "../../../../src/server/articles";

export const GET = defineHandler(() => listTags());
