import QRCode from "qrcode";
import figlet from "figlet";
import { Database } from "bun:sqlite";
import { QrGenPostSchema, type Post, type QRGenPost } from "./types/post.type";

// const db = new Database("posts.db");
const API_KEY = Bun.env.API_KEY || "fallback_key";

function validateApiKey(req: Bun.BunRequest) {
  // const auth = req.headers.get("authorization");
  const auth = req.headers.get("x-api-key");
  console.log(req.headers);

  if (auth !== `${API_KEY}`) {
    return new Response("Unauthorized", {
      status: 401,
    });
  }
}

const server = Bun.serve({
  port: process.env.PORT || 3000,
  routes: {
    // Static routes
    // "/api/status": new Response("OK"),

    // "/api/posts": {
    //   GET: (req) => {
    //     const validation = validateApiKey(req);
    //     if (validation?.status == 401) {
    //       return new Response("Unauthorized", {
    //         status: 401,
    //       });
    //     }

    //     const getAllPostsQuery = db.query("SELECT * FROM posts");
    //     const posts = getAllPostsQuery.all();
    //     return Response.json(posts);
    //   },
    //   // Create post
    //   POST: async (req) => {

    //     const validation = validateApiKey(req);
    //     if (validation?.status == 401) {
    //       return new Response("Unauthorized", {
    //         status: 401,
    //       });
    //     }

    //     const data: any = await req.json();

    //     if (!data.title || !data.content) {
    //       return new Response("Missing title or content", { status: 400 });
    //     }

    //     const post: Omit<Post, "id" | "created_at"> = {
    //       title: data.title,
    //       content: data.content,
    //     };

    //     const id = crypto.randomUUID();

    //     db.query(
    //       `INSERT INTO posts (id, title, content, created_at)
    //        VALUES (?, ?, ?, ?)`,
    //     ).run(id, post.title, post.content, new Date().toISOString());

    //     return Response.json({ id, ...post }, { status: 201 });
    //   },
    // },
    // // Get post by ID
    // "/api/posts/:id": {
    //   GET: (req) => {

    //     const validation = validateApiKey(req);
    //     if (validation?.status == 401) {
    //       return new Response("Unauthorized", {
    //         status: 401,
    //       });
    //     }

    //     const post = db
    //       .query("SELECT * FROM posts WHERE id = ?")
    //       .get(req.params.id);

    //     if (!post) {
    //       return new Response("Not Found", { status: 404 });
    //     }

    //     return Response.json(post);
    //   },
    // },

    "/api/qr": {
      POST: async (req) => {
        const validation = validateApiKey(req);
        if (validation?.status == 401) {
          return new Response("Unauthorized", {
            status: 401,
          });
        }

        const body: any = await req.json();
        const result = QrGenPostSchema.safeParse(body);

        if (!result.success) {
          return Response.json(result.error.issues, { status: 400 });
        }

        const post: QRGenPost = result.data;

        const qrSvg = await QRCode.toString(post.data, {
          type: "svg",
          width: post.size,
          color: {
            dark: post.color?.dark,
            light: post.color?.light,
          },
          errorCorrectionLevel: post.errorCorrectionLevel,
        });

        return new Response(qrSvg, {
          headers: {
            "Content-Type": "image/svg+xml",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, x-api-key",
          },
        });
      },
    },

    // Wildcard route for all routes that start with "/api/" and aren't otherwise matched
    "/*": Response.json({ message: "Not found" }, { status: 404 }),

    // Redirect from /blog/hello to /blog/hello/world
    // "/blog/hello": Response.redirect("/blog/hello/world"),

    // Serve a file by lazily loading it into memory
    // "/favicon.ico": Bun.file("./favicon.ico"),
  },
});

console.log(`Listening on ${server.url}`);
