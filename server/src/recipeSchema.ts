import { z } from "zod";

export const recipeSchema = z
  .object({
    title: z.string().trim().min(1, "Recipe title is required.").max(100, "Title is too long."),
    description: z.string().trim().max(500, "Description is too long."),
    photoUrl: z
      .string()
      .regex(/^\/api\/photos\/[0-9a-f-]{36}$/, "Upload the photo again.")
      .nullable(),
    status: z.enum(["DRAFT", "PUBLISHED"]),
    ingredients: z
      .array(
        z.object({
          name: z.string().trim().min(1, "Ingredient name is required.").max(100, "Name is too long."),
          amount: z.string().trim().max(50, "Amount is too long."),
        }),
      )
      .max(100, "Too many ingredients."),
    steps: z
      .array(
        z.object({
          instruction: z.string().trim().min(1, "Describe this step.").max(1000, "Step is too long."),
        }),
      )
      .max(100, "Too many steps."),
  })
  .superRefine((recipe, ctx) => {
    if (recipe.status !== "PUBLISHED") return;
    if (recipe.ingredients.length === 0) {
      ctx.addIssue({ code: "custom", path: ["ingredients"], message: "Add at least one ingredient." });
    }
    if (recipe.steps.length === 0) {
      ctx.addIssue({ code: "custom", path: ["steps"], message: "Add at least one step." });
    }
  });

export type RecipeInput = z.infer<typeof recipeSchema>;
