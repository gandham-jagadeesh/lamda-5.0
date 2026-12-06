import { Request, Response } from "express";
import { successResponse } from "../utils/api-success-response.js";
import { getAuthToken ,  createOAUTHurl} from "../services/googleCalender.service.js";


export async function handleCallback(req: Request, res: Response) {
  const code = req.query.code as string;
  const state = req.query.state as string;
  const error = req.query?.error as string  || undefined;
  console.log("state : ", state);
  console.log("code : ", code);
  console.log("erorr: ", error);
  const authTokens = await getAuthToken(code,state,error);
  successResponse(res, authTokens , 200, "sucessfully gotten access");
}


export async function oauthurl(req: Request, res: Response) {
  const userId = req.userId;
  const authTokens = await createOAUTHurl(userId);
  successResponse(res, authTokens , 200, "url for oauth flow");
}
