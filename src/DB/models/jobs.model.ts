import mongoose from "mongoose";

export interface IJobs {
  
  jobName: string;
}

const jobsSchema = new mongoose.Schema<IJobs>({
  jobName: { type: String ,required:true,trim:true,lowercase:true},
});

const jobsModel =
  mongoose.models.Jobs || mongoose.model<IJobs>("Jobs", jobsSchema);

export default jobsModel
