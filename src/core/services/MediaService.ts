import { inject, injectable } from "inversify";
import { TYPES } from "@/core/types";
import type IRepository from "@/lib/repositories/IRepository";
import { and, asc, eq, gte } from "@/lib/transformers/types";
import SessionUser from "../models/dto/SessionUser";
import c from "@/lib/loggers/console/ConsoleLogger";
import type { IDatabaseClient } from "@/lib/db/IDatabase";
import IFeedbackService from "./contracts/IFeedbackService";
import Feedback from "../models/domain/Feedback";
import { CustomError } from "@/lib/errors";
import IMediaService from "./contracts/IMediaService";
import Media from "../models/domain/Media";
import Config from "../models/domain/Config";
import { ConfigGroup } from "@/core/constants";
import path from "path";
import { unlink } from "fs/promises";
import { mediaTable, taskTable } from "@/core/orms/drizzle/mysql/schema";
import { eq as drizzleEq } from "drizzle-orm";

@injectable()
export default class MediaService implements IMediaService {

    constructor(
        @inject(TYPES.IDatabase) protected readonly dbClient: IDatabaseClient<any>,
        @inject(TYPES.IMediaRepository) private mediaRepository: IRepository<Media>,
        @inject(TYPES.IConfigRepository) private configRepository: IRepository<Config>) {

    }


    async createMedia(media: Media, sessionUser: SessionUser, mediaGroupValue: string = 'GENERAL'): Promise<void> {
        c.fs('MediaService > createMedia');
        if(!media) throw new CustomError('Invalid media object');
        if(!media.reservationId) throw new CustomError('Invalid reservationId');
        if(!media.customerId) throw new CustomError('Invalid customerId');
        if(!media.url) throw new CustomError('Invalid media url');

        const newMedia = new Media();
        newMedia.id = media.id;
        newMedia.reservationId = media.reservationId;
        newMedia.customerId = media.customerId;
        newMedia.url = media.url;

        c.i('Retrieving media group config id');
        const mediaGroup = await this.configRepository.findOne(and(
            eq("group", ConfigGroup.MEDIA_GROUP),
            eq("value", mediaGroupValue)
        ));
        if (!mediaGroup) throw new CustomError('Media service cannot find media group config');

        newMedia.mediaGroupId = mediaGroup.id;
        newMedia.createdAtUTC = new Date();
        newMedia.createdBy = sessionUser.id;
        newMedia.updatedAtUTC = new Date();
        newMedia.updatedBy = sessionUser.id;

        await this.mediaRepository.create(newMedia);
        c.fe('MediaService > createMedia');
    }


    async createCustomerMedia(media: Media, sessionUser: SessionUser): Promise<void> {
        c.fs('MediaService > createCustomerMedia');
        if(!media) throw new CustomError('Invalid media object');
        if(!media.customerId) throw new CustomError('Invalid customerId');
        if(!media.url) throw new CustomError('Invalid media url');

        const mediaGroup = await this.configRepository.findOne(and(
            eq("group", ConfigGroup.MEDIA_GROUP),
            eq("value", 'GENERAL')
        ));
        if (!mediaGroup) throw new CustomError('Media service cannot find media group config');

        const newMedia = new Media();
        newMedia.id = media.id;
        newMedia.reservationId = null;
        newMedia.customerId = media.customerId;
        newMedia.taskId = null;
        newMedia.url = media.url;
        newMedia.mediaGroupId = mediaGroup.id;
        newMedia.createdAtUTC = new Date();
        newMedia.createdBy = sessionUser.id;
        newMedia.updatedAtUTC = new Date();
        newMedia.updatedBy = sessionUser.id;

        await this.mediaRepository.create(newMedia);
        c.fe('MediaService > createCustomerMedia');
    }


    async findMediasByCustomerId(customerId: string): Promise<Media[]> {
        if(!customerId) throw new CustomError('Invalid customerId');
        const [medias] = await this.mediaRepository.findMany(eq("customerId", customerId), asc("createdAtUTC"));
        return medias;
    }

    async createTaskMedia(media: Media, sessionUser: SessionUser): Promise<void> {
        c.fs('MediaService > createTaskMedia');
        if (!media?.taskId) throw new CustomError('Invalid taskId');
        if (!media.url) throw new CustomError('Invalid media url');

        const [task] = await this.dbClient.db.select({ id: taskTable.id })
            .from(taskTable)
            .where(drizzleEq(taskTable.id, media.taskId));
        if (!task) throw new CustomError('Task not found');

        const mediaGroup = await this.configRepository.findOne(and(
            eq("group", ConfigGroup.MEDIA_GROUP),
            eq("value", 'GENERAL')
        ));
        if (!mediaGroup) throw new CustomError('Media service cannot find media group config');

        const newMedia = new Media();
        newMedia.id = media.id;
        newMedia.reservationId = null;
        newMedia.customerId = null;
        newMedia.taskId = media.taskId;
        newMedia.url = media.url;
        newMedia.mediaGroupId = mediaGroup.id;
        newMedia.createdAtUTC = new Date();
        newMedia.createdBy = sessionUser.id;
        newMedia.updatedAtUTC = new Date();
        newMedia.updatedBy = sessionUser.id;

        await this.mediaRepository.create(newMedia);
        c.fe('MediaService > createTaskMedia');
    }

    async findMediasByTaskId(taskId: string): Promise<Media[]> {
        if (!taskId) throw new CustomError('Invalid taskId');
        const [medias] = await this.mediaRepository.findMany(eq("taskId", taskId), asc("createdAtUTC"));
        return medias;
    }

    async deleteTaskMedia(taskId: string, mediaId: string, sessionUser: SessionUser): Promise<void> {
        if (!taskId || !mediaId) throw new CustomError('Invalid task or media id');
        const media = await this.mediaRepository.findById(mediaId);
        if (!media || media.taskId !== taskId) throw new CustomError('Task file not found');
        await this.deleteMedia(mediaId, sessionUser);
    }


    async deleteMedia(mediaId: string, sessionUser: SessionUser): Promise<void> {
        c.fs('MediaService > deleteMedia');
        if(!mediaId) throw new CustomError('Invalid mediaId');

        const media = await this.mediaRepository.findById(mediaId);
        if(!media) throw new CustomError('Media not found');

        //find file and delete from storage
        const filePath = path.join(process.cwd(), '', media.url);
        await unlink(filePath);

        await this.mediaRepository.delete(mediaId);
        c.fe('MediaService > deleteMedia');
    }


}