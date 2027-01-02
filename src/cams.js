// Curated public webcams, embedded via YouTube's player (owner keeps control;
// if an owner disables embedding or ends the stream, the player shows No Signal).
// YouTube cams verified live + embeddable 2026-12-28 (yt-dlp
// live_status=is_live, playable_in_embed=true); health-checked 2027-01-02 —
// Golden Temple stream went private, replaced with Mahakaleshwar, Ujjain
// (divyadarshan, same stream ID live since 2026-06-13, re-verified
// is_live + playable_in_embed + oEmbed 200 on 2027-01-02). Plus 15 direct
// HLS cams at the bottom, verified 2026-12-29. Total 55 cams (40 YouTube +
// 15 HLS), 19 of 24 countries.
// Re-hunted ae, pk, bd, lk, ng on YouTube 2026-12-29: only loops, news,
// radar graphics and offline/ephemeral cams — no verified cam, so those show
// an honest empty state instead of a fake feed.
// Fields: [youtubeId, name, category, channel]
export const CAMS_CHECKED='2027-01-02'
export const CAMS={
in:[['-BdYhAVkykw','Mahakaleshwar Temple, Ujjain','Landmarks','divyadarshan'],['LBGssUnJy58','Kashi Vishwanath, Varanasi','Landmarks','Ram Bhakti Original'],['vcQZbuKIWU8','Jagannath Temple, Puri','Landmarks','Jay Jagannath TV Hindi'],['QMRfgmBBi_A','Shirdi Sai Baba Temple','Landmarks','Saileela TV']],
us:[['ZxCeWQ3Lcig','Times Square, New York','Cities','EarthCam'],['n4I0d44oBEs','LAX Airport, Los Angeles','Airports','AirlineVideosLive+'],['i_zHnBgVPeQ','Las Vegas Strip','Cities','LV Strip Cam']],
gb:[['zMCea32gpmg','Abbey Road Crossing, London','Landmarks','EarthCam'],['P-NlDyi02LM','London Bridge & Thames','Cities','Beach Life Cams'],['JBfaZmbobr8','Notting Hill Gate, London','Cities','Notting Hill Gate Cam']],
np:[['qpI4A3nlfhQ','Mount Everest & Himalayas','Mountains','afarTV'],['PVvIVCkmQDY','Kathmandu','Cities','ZAZA Magazine']],
au:[['5uZa3-RMFos','Sydney Harbour','Cities','WebcamSydney'],['rK9D3wQ2WEw','Melbourne (South)','Cities','Will Clark']],
ca:[['qx7gry390YA','Niagara Falls','Nature','EarthCam'],['bbjwotvAvDM','Toronto CN Tower & Lake Ontario','Cities','TorontoLive4k']],
de:[['a6k2evUSFOU','Berlin, Tiergarten Skyline','Cities','Günther Kohlbecker'],['VAS9A0LRGHA','Marienplatz, Munich','Cities','LUDWIG BECK'],['Li3Dvqlo5uE','Germany Rolling Cams','Cities','feratel']],
fr:[['QI-PPEW2Bgc','Paris & Eiffel Tower','Landmarks','Paris75Webcam']],
es:[['ZGdeN8bJAog','Barcelona','Cities','Barcelona_Views'],['kUfuwa8mDrA','Spain Rolling Cams','Cities','SkylineWebcams']],
it:[['7-XBRpKSv4Q',"St Mark's Basin, Venice",'Landmarks','I Love You Venice'],['gXm3PGF4z0s',"Rome, St Peter's Dome",'Landmarks','Webcam Italia']],
jp:[['dfVK7ld38Ys','Shibuya Crossing, Tokyo','Cities','FNN Prime Online'],['_k-5U7IeK8g','Tokyo Bay','Cities','Tokyo Views LIVE']],
kr:[['vk5BHoDxXf0','Seoul Han River','Cities','RIVERWORKER'],['XoSWz6DyN-8','Hongdae, Seoul','Cities','Hongdae Live']],
br:[['1wHvXwpc1Kk','Copacabana, Rio de Janeiro','Beaches','Homes in Rio'],['XQ9MBlM0kCU','Balneário Camboriú','Beaches','CLIMA BC Brazil']],
mx:[['_3HCFccLKCw','Zócalo, Mexico City','Cities','webcamsdemexico'],['GYZs0ijxUCc','Playa Langosta, Cancún','Beaches','Webcams de México']],
za:[['UnuIU6uf00U','Table Mountain, Cape Town','Mountains','FLOORING.CO.ZA'],['4Zu64CmAjMo','Sea Point & Lions Head, Cape Town','Beaches','Vanilla']],
tr:[['mrSFjdir0cM',"Galata & Maiden's Tower, Istanbul",'Landmarks','Istanbul Golden Horn Live'],['6EUXe2Wn01A','Istanbul Airport','Airports','Istanbul Airport TV']],
id:[['L1duJDAqbJY','Bukit Jimbaran, Bali','Beaches','Bali Weather Live Stream']],
my:[['JLhDC02daeY','Kuala Lumpur Skyline','Cities','KL Skyline Live']],
sg:[['rQ3VvxadJeo','Downtown Singapore','Cities','SingReef'],['jGK19cpq4M0','Singapore CBD','Cities','Christoph Burgdorfer']],
}

// Direct HLS cams (no embed branding), played via hls.js like TV.
// Source lists: github.com/Sv3nskie/live-tourist-webcams + github.com/mirostep/webcams.
// Every stream verified 2026-12-29: https manifest 200, CORS *, segment loads.
// 15 kept of 30 in-scope (81 outside GlobeWave's 24 countries skipped;
// rejected: 7 http, 2 manifest 404, 2 segment 404, 1 SSL, 2 duplicates, 1 missing URL).
// Streams belong to their operators (4th field). Fields: [hlsUrl, name, category, operator]
export const HLS_CAMS={
us:[["https://wowza.hollywoodsign.org/hollywoodsignupper/upper.stream/playlist.m3u8", "Hollywood Sign – Upper Camera, Los Angeles", "Landmarks", "Hollywood Sign (hollywoodsign.org)"],["https://live6.brownrice.com:444/oceangallery/oceangallery.stream/main_playlist.m3u8", "Ocean City Boardwalk, Maryland", "Beaches", "Brownrice"],["https://video.dot.state.mn.us/public/C9181.stream/playlist.m3u8", "Minnesota - Traffic Camera C9181", "Traffic", "Minnesota DOT"],["https://video.dot.state.mn.us/public/C620.stream/playlist.m3u8", "Minnesota - Traffic Camera C620", "Traffic", "Minnesota DOT"]],
gb:[["https://camsecure.co/HLS/stives1a.m3u8", "St Ives Harbour, Cornwall", "Cities", "Camsecure"],["https://camsecure.uk/HLS/greystonesoban.m3u8", "Oban Bay and Harbour, Scotland", "Cities", "Camsecure"]],
de:[["https://cdn.livespotting.com/vpu/ehlpzb4g/nkw9elfh_hub.m3u8", "Alexanderplatz, Berlin", "Cities", "Livespotting"],["https://cdn.livespotting.com/vpu/8p96b3b9/l2mucuq9_hub.m3u8", "Hamburg Harbour Panorama from St. Michael's Church", "Cities", "Livespotting"],["https://cdn.livespotting.com/vpu/a6mam24n/fxmwsxp6_hub.m3u8", "Burgplatz and Rhine Promenade, Düsseldorf", "Cities", "Livespotting"],["https://cdn.livespotting.com/vpu/z5my1uz7/kpl2gjeg.m3u8", "Juist", "Beaches", "Livespotting"]],
fr:[["https://visionenvironnement.quanteec.com/contents/encodings/live/6d6a84d6-1f60-4fe8-746c-7561-6665-64-8686-4c545fab07c7d/master.m3u8", "Eiffel Tower View, Paris", "Landmarks", "Quanteec"],["https://ds2-cache.quanteec.com/contents/encodings/live/71f91515-0da8-4ec0-3830-3130-6d61-63-a198-57f6c867e12fd/master.m3u8", "Grande Plage, Biarritz", "Beaches", "Quanteec"],["https://ds2-cache.quanteec.com/contents/encodings/live/343dd1e5-2309-4a87-3939-3630-6d61-63-a8bc-488bbead67dcd/master.m3u8", "Saint-Tropez Harbour", "Cities", "Quanteec"]],
au:[["https://d1nm4r8e5x1rwd.cloudfront.net/cw/surfersparadisehighcamera.stream/playlist.m3u8", "Surfers Paradise Beach, Gold Coast", "Beaches", "CoastalCOMS (CloudFront)"],["https://d1nm4r8e5x1rwd.cloudfront.net/cw/burleighheadscamera.stream/playlist.m3u8", "Burleigh Heads Beach, Gold Coast", "Beaches", "CoastalCOMS (CloudFront)"]],
}
