// 所有 .ogg 文件
const audioModules = import.meta.glob('@/assets/radio/**/*.ogg', {
  eager: true,
  query: '?url',
  import: 'default',
})

// 不需要展示在列表中的文件夹
const EXCLUDED_FOLDERS = ['boss_intros', 'gamestart_intros', 'season_intros']

/**
 * 获取所有可播放文件列表，排除不需要的文件夹
 * @returns {{ folder: string, name: string, src: string, path: string }[]}
 */
export function getAllAudioFiles() {
  const files = []
  for (const [path, url] of Object.entries(audioModules)) {
    const normalizedPath = path.replace(/\\/g, '/')
    // 提取文件夹名（radio 下的第一级目录）
    const parts = normalizedPath.split('/')
    const radioIndex = parts.indexOf('radio')
    if (radioIndex === -1) continue
    const folder = parts[radioIndex + 1] // radio 后的文件夹名
    if (!folder || EXCLUDED_FOLDERS.includes(folder)) continue
    const fileName = parts.pop().replace(/\.ogg$/, '')
    files.push({
      folder,
      name: fileName,
      src: url,
      path: normalizedPath,
    })
  }
  return files
}

// 原有的随机获取函数不变
export function getRandomAudio(folder, filterStr = null) {
  const candidates = []
  for (const [path, url] of Object.entries(audioModules)) {
    const normalizedPath = path.replace(/\\/g, '/')
    if (!normalizedPath.includes(`/radio/${folder}/`)) continue
    const fileName = normalizedPath.split('/').pop().replace(/\.ogg$/, '')
    if (filterStr && !fileName.toLowerCase().includes(filterStr.toLowerCase())) continue
    candidates.push({ src: url, name: fileName })
  }
  if (candidates.length === 0) return null
  return candidates[Math.floor(Math.random() * candidates.length)]
}