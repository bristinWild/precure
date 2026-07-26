import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { demoRepositoryId, demoRepositoryUrl } from './demo-repository';
import { RepoService } from './repo.service';

const DEFAULT_QUESTION = 'What is this project and who is it for?';

@Controller('repo')
export class RepoController {
  constructor(private readonly repoService: RepoService) {}

  @Post('init')
  init(@Body('githubUrl') githubUrl: string) {
    return this.repoService.init(githubUrl || demoRepositoryUrl());
  }

  @Get('init')
  initFromQuery(@Query('githubUrl') githubUrl: string) {
    return this.repoService.init(githubUrl || demoRepositoryUrl());
  }

  @Get('status')
  status(@Query('repoId') repoId: string) {
    return this.repoService.repositoryStatus(repoId);
  }

  @Post('ask')
  askDirect(
    @Body('repoId') bodyRepoId: string,
    @Body('question') bodyQuestion: string,
    @Body('audience') bodyAudience: string | undefined,
    @Query('repoId') queryRepoId: string,
    @Query('question') queryQuestion: string,
    @Query('audience') queryAudience?: string,
  ) {
    return this.repoService.ask(
      bodyRepoId ?? queryRepoId ?? demoRepositoryId(),
      bodyQuestion ?? queryQuestion ?? DEFAULT_QUESTION,
      bodyAudience ?? queryAudience,
    );
  }

  @Get('ask')
  askFromQuery(
    @Query('repoId') repoId: string,
    @Query('question') question: string,
    @Query('audience') audience?: string,
  ) {
    return this.repoService.ask(
      repoId || demoRepositoryId(),
      question || DEFAULT_QUESTION,
      audience,
    );
  }

  @Post(':repoId/ask')
  ask(
    @Param('repoId') repoId: string,
    @Body('question') question: string,
    @Body('audience') audience?: string,
  ) {
    return this.repoService.ask(repoId, question, audience);
  }

  @Post('sync')
  syncDirect(
    @Body('repoId') bodyRepoId: string,
    @Query('repoId') queryRepoId: string,
  ) {
    return this.repoService.sync(
      bodyRepoId ?? queryRepoId ?? demoRepositoryId(),
    );
  }

  @Get('sync')
  syncFromQuery(@Query('repoId') repoId: string) {
    return this.repoService.sync(repoId || demoRepositoryId());
  }

  @Post(':repoId/sync')
  sync(@Param('repoId') repoId: string) {
    return this.repoService.sync(repoId);
  }

  @Get(':repoId/gaps')
  listGaps(@Param('repoId') repoId: string) {
    return this.repoService.listGaps(repoId);
  }

  @Get('gaps')
  listGapsDirect(@Query('repoId') repoId: string) {
    return this.repoService.listGaps(repoId || demoRepositoryId());
  }

  @Post('gaps')
  listGapsFromBody(
    @Body('repoId') bodyRepoId: string,
    @Query('repoId') queryRepoId: string,
  ) {
    return this.repoService.listGaps(
      bodyRepoId ?? queryRepoId ?? demoRepositoryId(),
    );
  }

  @Get(':repoId/gap-report')
  gapReport(@Param('repoId') repoId: string) {
    return this.repoService.gapReport(repoId);
  }

  @Get('report')
  gapReportDirect(@Query('repoId') repoId: string) {
    return this.repoService.gapReport(repoId || demoRepositoryId());
  }

  @Post('report')
  gapReportFromBody(
    @Body('repoId') bodyRepoId: string,
    @Query('repoId') queryRepoId: string,
  ) {
    return this.repoService.gapReport(
      bodyRepoId ?? queryRepoId ?? demoRepositoryId(),
    );
  }

  @Get(':repoId/architecture')
  getArchitecture(@Param('repoId') repoId: string) {
    return this.repoService.getArchitecture(repoId);
  }

  @Get('architecture')
  getArchitectureDirect(@Query('repoId') repoId: string) {
    return this.repoService.getArchitecture(repoId || demoRepositoryId());
  }

  @Post('architecture')
  getArchitectureFromBody(
    @Body('repoId') bodyRepoId: string,
    @Query('repoId') queryRepoId: string,
  ) {
    return this.repoService.getArchitecture(
      bodyRepoId ?? queryRepoId ?? demoRepositoryId(),
    );
  }

  @Get(':repoId/activity')
  activity(@Param('repoId') repoId: string) {
    return this.repoService.activity(repoId);
  }

  @Get('activity')
  activityDirect(@Query('repoId') repoId: string) {
    return this.repoService.activity(repoId || demoRepositoryId());
  }

  @Post('activity')
  activityFromBody(
    @Body('repoId') bodyRepoId: string,
    @Query('repoId') queryRepoId: string,
  ) {
    return this.repoService.activity(
      bodyRepoId ?? queryRepoId ?? demoRepositoryId(),
    );
  }

  @Get(':repoId/memory.zip')
  async downloadMemory(
    @Param('repoId') repoId: string,
    @Res() response: Response,
  ): Promise<void> {
    const archive = await this.repoService.createMemoryArchive(repoId);
    response.status(200);
    response.setHeader('content-type', 'application/zip');
    response.setHeader(
      'content-disposition',
      `attachment; filename="precure-memory-${repoId}.zip"`,
    );
    archive.on('error', (error) => response.destroy(error));
    archive.pipe(response);
    await archive.finalize();
  }

  @Get('memory/download')
  downloadMemoryFromQuery(
    @Query('repoId') repoId: string,
    @Req() request: Request,
  ) {
    return this.repoService.createMemoryDownloadLink(
      repoId || demoRepositoryId(),
      this.publicBaseUrl(request),
    );
  }

  @Post('memory/download')
  downloadMemoryFromBody(
    @Body('repoId') bodyRepoId: string,
    @Query('repoId') queryRepoId: string,
    @Req() request: Request,
  ) {
    return this.repoService.createMemoryDownloadLink(
      bodyRepoId ?? queryRepoId ?? demoRepositoryId(),
      this.publicBaseUrl(request),
    );
  }

  @Get('memory/file')
  async downloadMemoryFile(
    @Query('token') token: string,
    @Res() response: Response,
  ): Promise<void> {
    const repoId = this.repoService.verifyMemoryDownloadToken(token);
    response.setHeader('cache-control', 'private, no-store');
    return this.downloadMemory(repoId, response);
  }

  private publicBaseUrl(request: Request): string {
    const configured = process.env.PRECURE_PUBLIC_BASE_URL?.trim();
    if (configured) return configured;
    return `${request.protocol}://${request.get('host')}`;
  }
}
