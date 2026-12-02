/**
 * POST to a step of the recipient claim API.
 *
 * Only steps that carry a body (verify with a PIN) are sent as JSON. The other
 * steps (open, accept, acknowledge) are sent without a Content-Type: the server
 * answers 400 to "application/json" with an empty body, which left contacts
 * unable to open a claim.
 */
export async function claimPost(token: string, action: string, body?: object): Promise<Response> {
  const init: RequestInit = { method: 'POST' };
  if (body) {
    init.headers = { 'Content-Type': 'application/json' };
    init.body = JSON.stringify(body);
  }
  return fetch(`/api/claim/${token}/${action}`, init);
}
