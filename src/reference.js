// Independent photographic references, never sampled as textures.
const commons='https://commons.wikimedia.org/wiki/File:'
const unsplash='https://unsplash.com/photos/'
export const references=[
  ['从尖沙咀一侧看港岛。三张照片的焦距与拍摄年份不同。',
    'https://laurencelaigallery.com/products/victoria-harbour-day-of-hong-kong-2025-copy-1',
    'https://www.locationscout.net/hong-kong/45620-tsim-sha-tsui-promenade',
    commons+'Night_view_of_Hong_Kong_from_Tsim_Sha_Tsui.jpg'],
  ['参考中环海滨、摩天轮与国金二期的实拍。岸上和船上拍摄距离不同。',
    unsplash+'cityscape-photography-during-daytime-YmvYdFU4LvE',
    'https://www.dcfever.com/column/read.php?id=2936',
    unsplash+'a-city-skyline-at-night-with-a-ferris-wheel-in-the-foreground-FNWB9Ue2SLM'],
  ['从港内和海滨望西九龙，比较环球贸易广场与住宅群的相对高度。',
    commons+'International_Commerce_Centre_and_junk_%282017%29.jpg',
    commons+'HK_Harbour_at_Dusk_20110805.jpg',
    commons+'International_Commerce_Centre_on_Victoria_Harbour.jpg'],
  ['同日同机位的卢吉道三联照，日间一张拍于傍晚仍有日光时。模型沿用此处的观景方向。',
    ...['Day','Sunset','Night'].map(t=>commons+'Hong_Kong_Harbour_Lugard_Road,_'+t+'.jpg')],
  ['日间街景可沿皇后像广场步行，查看电话亭、港铁指示牌及电车轨道。夜间参考页包含汇丰总部亮灯实拍。',
    'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.2808423,114.1595012&heading=280&pitch=0&fov=75',
    unsplash+'a-tram-moves-through-a-city-street-at-dusk-Q9A4cNBhz9Q',
    'https://www.nationalgeographic.com/travel/article/paid-content-explore-5-architectural-icons-in-1-hong-kong-neighborhood'],
  ['日间为丰林阁实景。黄昏和夜间采用卢吉道及普乐道附近住宅的公开供图，仅作材质和灯光参考，无法确认其后期处理程度。',
    'https://www.am730.com.hk/article/524279',
    'https://www.epochtimes.com/gb/24/1/23/n14164452.htm',
    'https://www.hk01.com/地產樓市/895004/菱電山頂普樂道8號洋房4-28億內部轉讓-前身為法國領事官邸'],
  ['凌霄阁正面和山顶广场的相近角度。观景台海拔与建筑本身高度是两个不同的数值。',
    'https://travel.yam.com/article/131846',
    'https://www.thepeak.com.hk/en/gallery/image-gallery',
    'https://www.hongkongheritage.org/nodes/view/19739']
]
export function showRefs(key,name){
  const [note,...urls]=references[key]
  document.querySelector('#refTitle').textContent=name+' · 实拍参考'
  document.querySelector('#refNote').textContent=note
  document.querySelectorAll('#refs a').forEach((a,j)=>{a.href=urls[j]})
}
