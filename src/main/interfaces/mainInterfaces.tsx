
// Need-update
export interface GithubResponse {
  version: string
  downloadLink: string
}
export interface UpdateReply {
  requireUpdate: boolean
  currentVersion: number
  githubResponse: GithubResponse

}

