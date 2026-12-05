import { Request, Response } from "express";
import { BlogStatus } from "../../generated/prisma/client.js";
import { ApiError } from "../../utils/api-error.js";
import { parsePagination } from "../../utils/pagination.js";
import { parseRequiredInt } from "../../utils/request-parser.js";
import { BlogService } from "./blog.service.js";

const parseOptionalBlogStatus = (value: unknown): BlogStatus | undefined => {
  if (value === undefined || value === "") return undefined;

  if (
    typeof value !== "string" ||
    !Object.values(BlogStatus).includes(value as BlogStatus)
  ) {
    throw new ApiError(
      `status must be one of: ${Object.values(BlogStatus).join(", ")}`,
      400,
    );
  }

  return value as BlogStatus;
};

export class BlogController {
  constructor(private blogService: BlogService) {}

  // ###########################################################################
  // blog
  // ###########################################################################

  // Optional ?status=DRAFT|PUBLISHED filter.
  getBlogs = async (req: Request, res: Response) => {
    const { page, limit } = parsePagination(req.query);
    const status = parseOptionalBlogStatus(req.query.status);

    const result = await this.blogService.getBlogs(page, limit, status);

    res.status(200).send(result);
  };

  getBlogBySlug = async (req: Request, res: Response) => {
    const slug = req.params.slug;

    if (typeof slug !== "string" || slug === "") {
      throw new ApiError("slug is required", 400);
    }

    const result = await this.blogService.getBlogBySlug(slug);

    res.status(200).send(result);
  };

  getBlog = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.blogId, "blogId");

    const result = await this.blogService.getBlogById(id);

    res.status(200).send(result);
  };

  createBlog = async (req: Request, res: Response) => {
    const result = await this.blogService.createBlog(req.body);

    res.status(201).send(result);
  };

  updateBlog = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.blogId, "blogId");

    const result = await this.blogService.updateBlog(id, req.body);

    res.status(200).send(result);
  };

  deleteBlog = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.blogId, "blogId");

    const result = await this.blogService.deleteBlog(id);

    res.status(200).send(result);
  };

  // ###########################################################################
  // blog content
  // ###########################################################################

  getContents = async (req: Request, res: Response) => {
    const blogId = parseRequiredInt(req.params.blogId, "blogId");

    const result = await this.blogService.getContents(blogId);

    res.status(200).send(result);
  };

  createContent = async (req: Request, res: Response) => {
    const blogId = parseRequiredInt(req.params.blogId, "blogId");

    const result = await this.blogService.createContent(blogId, req.body);

    res.status(201).send(result);
  };

  updateContent = async (req: Request, res: Response) => {
    const contentId = parseRequiredInt(req.params.contentId, "contentId");

    const result = await this.blogService.updateContent(contentId, req.body);

    res.status(200).send(result);
  };

  deleteContent = async (req: Request, res: Response) => {
    const contentId = parseRequiredInt(req.params.contentId, "contentId");

    const result = await this.blogService.deleteContent(contentId);

    res.status(200).send(result);
  };
}
