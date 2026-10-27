import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = [
  process.env.PSTACK_OPENCODE_HOME,
  here,
  join(here, "..", "pstack"),
  join(here, ".."),
  join(here, "pstack"),
]
  .filter(Boolean)
  .find((candidate) => existsSync(join(candidate, "manifest.json")));

if (!root) throw new Error("pstack: could not find manifest.json next to the plugin");

const manifest = JSON.parse(readFileSync(join(root, "manifest.json"), "utf8"));

function stripFrontmatter(text) {
  const match = text.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
  return match ? text.slice(match[0].length) : text;
}

function read(path) {
  return readFileSync(join(root, path), "utf8");
}

function skillInfo(skill) {
  return {
    id: skill.id,
    name: skill.name,
    description: skill.description,
    ...(skill.autoinvoke === undefined ? {} : { autoinvoke: skill.autoinvoke }),
    path: join(root, skill.path),
    content: stripFrontmatter(read(skill.path)),
  };
}

export default {
  id: "pstack",
  async setup(ctx) {
    ctx.skill.transform((editor) => {
      for (const skill of manifest.skills) {
        const info = skillInfo(skill);
        if (editor.get(info.id)) editor.update(info.id, (current) => Object.assign(current, info));
        else editor.add(info);
      }
    });

    ctx.command.transform((editor) => {
      for (const command of manifest.commands) {
        editor.add({
          name: command.name,
          description: command.description,
          execute: async (input) => {
            const text = (input.prompt.text ?? "").trim();
            await ctx.session.prompt({
              sessionID: input.sessionID,
              text: text || `Follow the ${command.skill} pstack skill.`,
              files: input.prompt.files,
              agents: input.prompt.agents,
              skills: [...(input.prompt.skills ?? []), { id: command.skill }],
              delivery: input.delivery,
            });
          },
        });
      }
    });

    ctx.agent.transform((editor) => {
      for (const agent of manifest.agents) {
        const system = stripFrontmatter(read(agent.path));
        editor.update(agent.id, (current) => {
          current.name = agent.name;
          current.description = agent.description;
          current.mode = "subagent";
          current.system = system;
          current.hidden = false;
        });
      }
    });
  },
};
