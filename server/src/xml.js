export function getMemberMessagesRequestXml(authToken) {
  return `<?xml version="1.0" encoding="utf-8"?><GetMemberMessagesRequest xmlns="urn:ebay:apis:eBLBaseComponents"><RequesterCredentials><eBayAuthToken>${escapeXml(authToken)}</eBayAuthToken></RequesterCredentials><MailMessageType>All</MailMessageType><MessageStatus>Unanswered</MessageStatus></GetMemberMessagesRequest>`;
}
export function addMemberMessageRTQRequestXml(authToken,itemId,recipientId,subject,body,parentMessageId) {
  const itemIdPart = itemId ? `<ItemID>${escapeXml(itemId)}</ItemID>` : "";
  const parentPart = parentMessageId ? `<ParentMessageID>${escapeXml(parentMessageId)}</ParentMessageID>` : "";
  return `<?xml version="1.0" encoding="utf-8"?><AddMemberMessageRTQRequest xmlns="urn:ebay:apis:eBLBaseComponents"><RequesterCredentials><eBayAuthToken>${escapeXml(authToken)}</eBayAuthToken></RequesterCredentials>${itemIdPart}<MemberMessage><Subject>${escapeXml(subject)}</Subject><Body>${escapeXml(body)}</Body><RecipientID>${escapeXml(recipientId)}</RecipientID>${parentPart}</MemberMessage></AddMemberMessageRTQRequest>`;
}
export function getOrdersRequestXml(authToken,createFromISO,createToISO) {
  return `<?xml version="1.0" encoding="utf-8"?><GetOrdersRequest xmlns="urn:ebay:apis:eBLBaseComponents"><RequesterCredentials><eBayAuthToken>${escapeXml(authToken)}</eBayAuthToken></RequesterCredentials><CreateTimeFrom>${escapeXml(createFromISO)}</CreateTimeFrom><CreateTimeTo>${escapeXml(createToISO)}</CreateTimeTo><OrderRole>Seller</OrderRole><OrderStatus>All</OrderStatus><Pagination><EntriesPerPage>50</EntriesPerPage></Pagination></GetOrdersRequest>`;
}
export function getMyeBaySellingRequestXml(authToken) {
  return `<?xml version="1.0" encoding="utf-8"?><GetMyeBaySellingRequest xmlns="urn:ebay:apis:eBLBaseComponents"><RequesterCredentials><eBayAuthToken>${escapeXml(authToken)}</eBayAuthToken></RequesterCredentials><ActiveList><Sort>TimeLeft</Sort><Pagination><EntriesPerPage>50</EntriesPerPage></Pagination></ActiveList></GetMyeBaySellingRequest>`;
}
function escapeXml(unsafe) {
  if (unsafe === undefined || unsafe === null) return "";
  return String(unsafe).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;");
}
