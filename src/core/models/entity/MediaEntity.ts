import EntityBase from "../../../lib/models/entity/EntityBase";

export default class MediaEntity extends EntityBase{
    public reservationId: string | null = null;
    public customerId: string | null = null;
    public taskId: string | null = null;
    public mediaGroupId: string = "";
    public url: string = "";
}