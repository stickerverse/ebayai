import axios from "axios";
import config from "./config.js";
import logger from "./logger.js";
import { XMLParser } from "fast-xml-parser";
import pRetry from "p-retry";
import { getMemberMessagesRequestXml, addMemberMessageRTQRequestXml, getOrdersRequestXml, getMyeBaySellingRequestXml } from "./xml.js";
const parser = new XMLParser({ ignoreAttributes:false, attributeNamePrefix:"@" });
async function makeApiCall(callName, xmlBody) {
  const headers = {
    "Content-Type": "text/xml",
    "X-EBAY-API-COMPATIBILITY-LEVEL": config.EBAY_API_COMPATIBILITY_LEVEL,
    "X-EBAY-API-DEV-NAME": config.EBAY_DEV_ID,
    "X-EBAY-API-APP-NAME": config.EBAY_APP_ID,
    "X-EBAY-API-CERT-NAME": config.EBAY_CERT_ID,
    "X-EBAY-API-CALL-NAME": callName,
    "X-EBAY-API-SITEID": "0"
  };
  const doRequest = async () => {
    const resp = await axios.post(config.EBAY_API_URL, xmlBody, { headers, timeout: 20000 });
    if (!resp || !resp.data) throw new Error("Empty response from eBay API");
    const parsed = parser.parse(resp.data);
    return parsed;
  };
  try {
    const result = await pRetry(doRequest, { retries: 2 });
    return result;
  } catch (err) {
    logger.error("eBay API error", err && err.message ? err.message : String(err));
    throw err;
  }
}
function normalizeToArray(node, key) {
  if (!node) return [];
  const value = node[key];
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}
export async function fetchUnansweredMessages() {
  const xml = getMemberMessagesRequestXml(config.EBAY_AUTH_TOKEN);
  const parsed = await makeApiCall("GetMemberMessages", xml);
  const root = parsed.GetMemberMessagesResponse || parsed;
  const memberMessages = normalizeToArray(root, "MemberMessage");
  const messages = [];
  for (const m of memberMessages) {
    const body = m?.Body ?? m?.Question ?? m?.Text ?? "";
    messages.push({
      id: m?.MessageID || null,
      sender: m?.SenderID || null,
      subject: m?.Subject || "",
      body: String(body),
      itemId: m?.ItemID || null,
      read: m?.MessageStatus === "Answered"
    });
  }
  return messages;
}
export async function sendReply({ recipientId, subject, body, itemId, parentMessageId }) {
  const xml = addMemberMessageRTQRequestXml(config.EBAY_AUTH_TOKEN, itemId, recipientId, subject, body, parentMessageId);
  const parsed = await makeApiCall("AddMemberMessageRTQ", xml);
  const root = parsed.AddMemberMessageRTQResponse || parsed;
  const ack = root?.Ack || null;
  return ack;
}
export async function fetchOrders(daysBack = 30) {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - daysBack);
  const xml = getOrdersRequestXml(config.EBAY_AUTH_TOKEN, from.toISOString(), to.toISOString());
  const parsed = await makeApiCall("GetOrders", xml);
  const root = parsed.GetOrdersResponse || parsed;
  let ordersNode = [];
  if (root?.OrderArray && root.OrderArray.Order) ordersNode = normalizeToArray(root.OrderArray, "Order");
  else if (root.Order) ordersNode = normalizeToArray(root, "Order");
  const orders = [];
  for (const o of ordersNode) {
    const totalNode = o?.Total || null;
    const totalValue = totalNode && typeof totalNode === "object" ? (totalNode._text || totalNode["@_text"] || "") : totalNode || "";
    const currency = totalNode && typeof totalNode === "object" ? (totalNode["@currencyID"] || "") : "";
    orders.push({
      orderId: o?.OrderID || null,
      buyerUserId: o?.BuyerUserID || null,
      total: String(totalValue),
      currency: String(currency)
    });
  }
  return orders;
}
export async function fetchActiveListings() {
  const xml = getMyeBaySellingRequestXml(config.EBAY_AUTH_TOKEN);
  const parsed = await makeApiCall("GetMyeBaySelling", xml);
  const root = parsed.GetMyeBaySellingResponse || parsed;
  let itemsNode = [];
  if (root?.ActiveList && root.ActiveList.ItemArray && root.ActiveList.ItemArray.Item) itemsNode = normalizeToArray(root.ActiveList.ItemArray, "Item");
  else if (root?.ActiveList && root.ActiveList.Item) itemsNode = normalizeToArray(root.ActiveList, "Item");
  const items = [];
  for (const i of itemsNode) {
    items.push({
      itemId: i?.ItemID || null,
      title: i?.Title || "",
      galleryUrl: i?.GalleryURL || ""
    });
  }
  return items;
}
export async function testConnection() {
  const listings = await fetchActiveListings();
  return { ok: true, count: Array.isArray(listings) ? listings.length : 0 };
}
