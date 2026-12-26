import { defineHandler } from "void";
import { listArticles } from "../../../../src/server/articles";

export const GET = defineHandler(() => listArticles());
