import z from "zod";

type FileNode = {
  file: {
    contents: string | unknown;
  };
};

type DirectoryNode = {
  directory: {
    [key: string]: FileNode | DirectoryNode;
  };
};

/*
This schema defines the expected structure for the generated app scripts. It's a way to tell the OpenAI model the
expected data format for the app to ensure consistency and organization. Each key in the schema corresponds to an object mapping
string keys to string values.
*/
export const generatedAppSchema = z.object({
  components: z.object({}).catchall(z.string()),
  styles: z.object({}).catchall(z.string()),
  pages: z.object({}).catchall(z.string()),
});

/*
This JSON object defines a starting file structure for a Canva design 
converted into a Vite + React application. It includes configuration 
files like package.json, Vite config, and an HTML entry point, along 
with an initial folder structure under src/. 

The structure of this JSON object is based on the Mental Model for loading files to a StackBlitz WebContainer 
(https://webcontainers.io/guides/working-with-the-file-system) 
*/

export class ProjectSchema {
  static getProjectSchema() {
    return {
      "package.json": {
        file: {
          contents: `{
  "name": "canva-vite-react-app",
  "version": "1.0.0",
  "description": "Your Canva Design as a Vite + React Project",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "serve": "vite preview --port 4173"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.0.0",
    "vite": "^5.0.0",
    "autoprefixer": "^10.4.14",
    "postcss": "^8.4.24"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.23.0",
    "clsx": "^2.1.0",
    "@heroicons/react": "^2.1.0",
    "react-icons": "^4.12.0",
    "@headlessui/react": "^1.7.0"
  },
  "keywords": [
    "vite",
    "react",
    "tailwind",
    "css",
    "frontend",
    "modern"
  ],
  "author": "",
  "license": "MIT",
  "engines": {
    "node": ">=18.0.0"
  }
}
`,
        },
      },

      "vite.config.js": {
        file: {
          contents:
            "import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\n\nexport default defineConfig({\n  plugins: [react()],\n  \n  // Basic server configuration\n  server: {\n    port: 3000,\n    host: true, // Listen on all addresses\n    open: true  // Open browser on server start\n  },\n  \n  // Build configuration\n  build: {\n    outDir: 'dist',\n    sourcemap: true,\n    minify: 'esbuild'\n  },\n  \n  // Public base path\n  base: './',\n  \n  // Define global constants\n  define: {\n    __APP_VERSION__: JSON.stringify(process.env.npm_package_version)\n  }\n})",
        },
      },

      "index.html": {
        file: {
          contents: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap" rel="stylesheet" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Vite App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`,
        },
      },

      "README.md": {
        file: {
          contents: `
       # Protosite Generated App

This React app was generated using **Protosite**, a tool from Canva that converts design exports into a fully functional React app scaffold.

You can now customize the code, add functionality, and deploy your site live.

---

## Project Structure

The generated app includes:

- Modern React components
- Clean Tailwind-based styling
- Responsive layout matching the original design
- Vite for fast development and builds

---

## Deployment Recommendations

Here are a few platforms where you can easily deploy this app:

### [Netlify](https://netlify.com)
### [Vercel](https://vercel.com)
### [Render](https://render.com)

        `,
        },
      },

      src: {
        directory: {
          components: {
            directory: {} as { [key: string]: FileNode | DirectoryNode },
          },
          styles: {
            directory: {} as { [key: string]: FileNode | DirectoryNode },
          },
        } as {
          components: DirectoryNode;
          styles: DirectoryNode;
          [key: string]: FileNode | DirectoryNode;
        },
      },
    };
  }
}

export function buildFileTree(project: any) {
  const projectSchema = ProjectSchema.getProjectSchema();

  if (project?.components) {
    for (const [file, code] of Object.entries(project.components)) {
      projectSchema.src.directory.components.directory[file] = {
        file: {
          contents: code,
        },
      };
    }
  }

  if (project?.styles) {
    for (const [file, code] of Object.entries(project.styles)) {
      projectSchema.src.directory.styles.directory[file] = {
        file: {
          contents: code,
        },
      };
    }
  }

  if (project?.pages) {
    for (const [file, code] of Object.entries(project.pages)) {
      projectSchema.src.directory[file] = {
        file: {
          contents: code,
        },
      };
    }
  }

  return projectSchema;
}
