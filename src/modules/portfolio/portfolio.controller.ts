import { Request, Response } from "express";
import { parsePagination } from "../../utils/pagination.js";
import { parseRequiredInt } from "../../utils/request-parser.js";
import { PortfolioService } from "./portfolio.service.js";

export class PortfolioController {
  constructor(private portfolioService: PortfolioService) {}

  // ###########################################################################
  // portfolio
  // ###########################################################################

  getPortfolios = async (req: Request, res: Response) => {
    const { page, limit } = parsePagination(req.query);

    const result = await this.portfolioService.getPortfolios(page, limit);

    res.status(200).send(result);
  };

  getPortfolio = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.portfolioId, "portfolioId");

    const result = await this.portfolioService.getPortfolio(id);

    res.status(200).send(result);
  };

  createPortfolio = async (req: Request, res: Response) => {
    const result = await this.portfolioService.createPortfolio(req.body);

    res.status(201).send(result);
  };

  updatePortfolio = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.portfolioId, "portfolioId");

    const result = await this.portfolioService.updatePortfolio(id, req.body);

    res.status(200).send(result);
  };

  deletePortfolio = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.portfolioId, "portfolioId");

    const result = await this.portfolioService.deletePortfolio(id);

    res.status(200).send(result);
  };

  // ###########################################################################
  // portfolio content
  // ###########################################################################

  getContents = async (req: Request, res: Response) => {
    const portfolioId = parseRequiredInt(req.params.portfolioId, "portfolioId");

    const result = await this.portfolioService.getContents(portfolioId);

    res.status(200).send(result);
  };

  createContent = async (req: Request, res: Response) => {
    const portfolioId = parseRequiredInt(req.params.portfolioId, "portfolioId");

    const result = await this.portfolioService.createContent(
      portfolioId,
      req.body,
    );

    res.status(201).send(result);
  };

  updateContent = async (req: Request, res: Response) => {
    const contentId = parseRequiredInt(req.params.contentId, "contentId");

    const result = await this.portfolioService.updateContent(
      contentId,
      req.body,
    );

    res.status(200).send(result);
  };

  deleteContent = async (req: Request, res: Response) => {
    const contentId = parseRequiredInt(req.params.contentId, "contentId");

    const result = await this.portfolioService.deleteContent(contentId);

    res.status(200).send(result);
  };
}
