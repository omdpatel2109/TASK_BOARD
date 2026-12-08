//connects frontend API requests to local backend
import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { serverApi } from "@/lib/serverApi";

type RouteContext = {
    params: Promise<{path: string[]}>;
};

//handles incoming API requests
//request - Contains information about the request coming from your frontend
//context - Contains the dynamic URL parameters, such as tasks, comments or tasks/101
async function handleRequest(request: NextRequest, context: RouteContext){
    try{
        const { path } = await context.params;

        // Allow only the resources used by this application
        const allowedResources = ["tasks", "columns", "comments", "workflows", "translations"];

        if(!allowedResources.includes(path[0])){
            return NextResponse.json(
                { message: "Invalid API resource." },
                { status: 404 }
            );
        }
        //It creates the actual URL path that will be sent to backend with query params
        const endpoint = `/${path.join("/")}${request.nextUrl.search}`;

        //for request body is require or not (GET only send the retrieve data)
        const body = request.method === "GET" ? undefined : await request.text();

        const response = await serverApi.request({
            url: endpoint,
            method: request.method,
            data: body,
            headers: {
                "Content-Type":
                    request.headers.get("content-type") ||
                    "application/json",
            },
        });

        return NextResponse.json(response.data, {
            status: response.status,
        });

    }catch(error){
        if(axios.isAxiosError(error)){
            return NextResponse.json(
                error.response?.data || {
                    message: "Unable to connect to the backend.",
                },
                {
                    status: error.response?.status || 502,
                }
            );
        }

        console.error("Backend proxy error:", error);
        return NextResponse.json(
            { message: "Something went wrong." },
            { status: 500 }
        );
    }
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PATCH = handleRequest;
export const PUT = handleRequest;
export const DELETE = handleRequest;