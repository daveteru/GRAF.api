import { Request, Response } from "express";
import { parsePagination } from "../../utils/pagination.js";
import { parseRequiredInt } from "../../utils/request-parser.js";
import { AuthorService } from "./author.service.js";

export class AuthorController {
  constructor(private authorService: AuthorService) {}

  getAuthors = async (req: Request, res: Response) => {
    const { page, limit } = parsePagination(req.query);

    const result = await this.authorService.getAuthors(page, limit);

    res.status(200).send(result);
  };

  getAuthor = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.authorId, "authorId");

    const result = await this.authorService.getAuthor(id);

    res.status(200).send(result);
  };

  createAuthor = async (req: Request, res: Response) => {
    const result = await this.authorService.createAuthor(req.body);

    res.status(201).send(result);
  };

  updateAuthor = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.authorId, "authorId");

    const result = await this.authorService.updateAuthor(id, req.body);

    res.status(200).send(result);
  };

  deleteAuthor = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.authorId, "authorId");

    const result = await this.authorService.deleteAuthor(id);

    res.status(200).send(result);
  };
}
