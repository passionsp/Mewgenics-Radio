import { ref, computed } from 'vue'
import { allSongs, stateMachineDef } from '@/data/radioData.js'
import { getRandomAudio } from './useAudioLoader.js'

// 文件夹 → 状态机状态名映射（用于用户手动选择播放）
const folderToState = {
  intros: 'intro',
  songs: 'song',
  outros: 'outro',
  call_letters: 'call_letter',
  transitions: 'transitional',
  commercialbreak: 'commercial_intro',
  commercials: 'commercial',
  segments: 'dj_segment',
  // 其他未列出的文件夹将被视为 'custom'
}

function randomPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function useRadioMachine() {
  const currentState = ref('begin')
  const currentTrack = ref(null)   // { name, src, state, songField? }
  const isPlaying = ref(false)
  const isPaused = ref(false)
  const history = ref([])
  const songsOnlyMode = ref(false)

  const currentSongField = ref(null)
  const pendingSongField = ref(null)

  let audioElement = null
  // 用于在手动播放结束后跳转到指定状态
  let pendingNextState = null

  function getAudio() {
    if (!audioElement) {
      audioElement = new Audio()
      // ended 事件只注册一次，我们在回调里根据情况处理
      audioElement.addEventListener('ended', onTrackEnded)
    }
    return audioElement
  }

  function onTrackEnded() {
    // 暂停状态不处理（实际上音频暂停时不会触发 ended，但做层保护）
    if (!isPlaying.value || isPaused.value) return
    // 如果正在手动播放（通过 playNow 触发），则使用 pendingNextState 跳转
    if (pendingNextState) {
      const next = pendingNextState
      pendingNextState = null
      setState(next)
      return
    }
    // 否则正常状态机跳转
    transitionToNextState()
  }

  function pickAudioForState(state, songField) {
    if (state === 'song') {
      if (!songField) return null
      return getRandomAudio('songs', songField)
    }
    if (state === 'intro') {
      if (!songField) return null
      return getRandomAudio('intros', songField)
    }
    if (state === 'outro') {
      if (!songField) return null
      return getRandomAudio('outros', songField)
    }
    // 其他标准状态
    const folder = getFolderFromState(state)
    if (!folder) return null
    return getRandomAudio(folder)
  }

  // 辅助：状态名 → 文件夹名
  function getFolderFromState(state) {
    const map = {
      call_letter: 'call_letters',
      transitional: 'transitions',
      commercial_intro: 'commercialbreak',
      commercial: 'commercials',
      dj_segment: 'segments',
      // custom 状态没有固定文件夹
    }
    return map[state] || null
  }

  function setState(stateName) {
    if (!stateMachineDef[stateName] && stateName !== 'songs_only' && stateName !== 'custom') {
      stop()
      return
    }

    // 纯歌曲模式特殊处理
    if (songsOnlyMode.value && stateName === 'songs_only') {
      const randomSong = randomPick(allSongs)
      currentSongField.value = randomSong.id
      const audio = getRandomAudio('songs', randomSong.id)
      if (audio) {
        currentTrack.value = { ...audio, state: 'songs_only', songField: randomSong.id }
        history.value.push({ state: 'songs_only', name: audio.name, time: new Date() })
        playTrack(audio.src)
      } else {
        // 模拟
        currentTrack.value = { name: `（无音频）songs_only`, src: '', state: 'songs_only' }
        history.value.push({ state: 'songs_only', name: currentTrack.value.name, time: new Date() })
        setTimeout(() => onTrackEnded(), 1500)
      }
      currentState.value = 'songs_only'
      return
    }

    currentState.value = stateName

    if (stateName === 'begin') {
      transitionToNextState()
      return
    }

    if (stateName === 'intro') {
      if (!pendingSongField.value) {
        pendingSongField.value = randomPick(allSongs).id
      }
      const audio = pickAudioForState('intro', pendingSongField.value)
      if (audio) {
        currentTrack.value = { ...audio, state: 'intro', songField: pendingSongField.value }
        history.value.push({ state: 'intro', name: audio.name, time: new Date() })
        playTrack(audio.src)
      } else {
        currentTrack.value = { name: `（无音频）intro`, src: '', state: 'intro' }
        history.value.push({ state: 'intro', name: currentTrack.value.name, time: new Date() })
        setTimeout(() => onTrackEnded(), 1500)
      }
      return
    }

    if (stateName === 'song') {
      let songField = pendingSongField.value || randomPick(allSongs).id
      pendingSongField.value = null
      currentSongField.value = songField
      const audio = pickAudioForState('song', songField)
      if (audio) {
        currentTrack.value = { ...audio, state: 'song', songField }
        history.value.push({ state: 'song', name: audio.name, time: new Date() })
        playTrack(audio.src)
      } else {
        currentTrack.value = { name: `（无音频）song`, src: '', state: 'song' }
        history.value.push({ state: 'song', name: currentTrack.value.name, time: new Date() })
        setTimeout(() => onTrackEnded(), 2000)
      }
      return
    }

    if (stateName === 'outro') {
      const audio = pickAudioForState('outro', currentSongField.value)
      if (audio) {
        currentTrack.value = { ...audio, state: 'outro', songField: currentSongField.value }
        history.value.push({ state: 'outro', name: audio.name, time: new Date() })
        playTrack(audio.src)
      } else {
        currentTrack.value = { name: `（无音频）outro`, src: '', state: 'outro' }
        history.value.push({ state: 'outro', name: currentTrack.value.name, time: new Date() })
        transitionToNextState()
      }
      return
    }

    // 其他标准状态
    const audio = pickAudioForState(stateName)
    if (audio) {
      currentTrack.value = { ...audio, state: stateName }
      history.value.push({ state: stateName, name: audio.name, time: new Date() })
      playTrack(audio.src)
    } else {
      currentTrack.value = { name: `（无音频）${stateName}`, src: '', state: stateName }
      history.value.push({ state: stateName, name: currentTrack.value.name, time: new Date() })
      setTimeout(() => onTrackEnded(), 1500)
    }
  }

  function transitionToNextState() {
    const cfg = songsOnlyMode.value ? { next: ['songs_only'] } : stateMachineDef[currentState.value]
    if (!cfg || !cfg.next || cfg.next.length === 0) {
      stop()
      return
    }

    if (currentState.value === 'song') {
      const nextState = randomPick(cfg.next)
      if (nextState !== 'outro') {
        currentSongField.value = null
      }
      setState(nextState)
    } else {
      const nextState = randomPick(cfg.next)
      setState(nextState)
    }
  }

  function playTrack(src) {
    const audio = getAudio()
    if (src) {
      audio.src = src
      audio.play().catch(err => {
        console.warn('播放失败:', err)
        setTimeout(() => { if (isPlaying.value && !isPaused.value) onTrackEnded() }, 3000)
      })
    } else {
      // 模拟播放已经通过 setTimeout 调用 onTrackEnded，这里什么都不做
    }
    isPlaying.value = true
    isPaused.value = false
  }

  // --- 暂停 / 恢复 ---
  function togglePause() {
    if (!isPlaying.value || !audioElement) return
    if (isPaused.value) {
      audioElement.play()
      isPaused.value = false
    } else {
      audioElement.pause()
      isPaused.value = true
    }
  }

  // --- 手动选择播放 ---
  /**
   * 直接播放用户选择的文件，播完后自动跳转到指定状态
   * @param {{ src: string, name: string, folder: string }} fileInfo
   */
  function playNow(fileInfo) {
    // 停止当前播放，但不改变 isPlaying 状态
    if (audioElement) {
      audioElement.pause()
      audioElement.currentTime = 0
      // 移除旧的 ended 监听？我们的 ended 是固定的，没关系
    }
    // 根据文件夹确定下一个状态
    const nextState = folderToState[fileInfo.folder] || 'custom'
    pendingNextState = nextState

    // 更新当前 track 信息
    currentTrack.value = {
      name: fileInfo.name,
      src: fileInfo.src,
      state: nextState,
    }
    history.value.push({ state: nextState, name: fileInfo.name, time: new Date() })

    // 播放
    const audio = getAudio()
    audio.src = fileInfo.src
    audio.play().catch(err => {
      console.warn('播放失败:', err)
      // 模拟结束
      setTimeout(() => {
        if (isPlaying.value && !isPaused.value) onTrackEnded()
      }, 3000)
    })
    // 确保 isPlaying 为 true（如果电台之前没启动，这里启动）
    if (!isPlaying.value) {
      isPlaying.value = true
    }
    isPaused.value = false
    // 当前状态设为 custom 或其他，但不影响主流程，因为结束后会用 pendingNextState 跳转
    currentState.value = nextState
  }

  // 公开方法
  function play() {
    if (isPlaying.value) return
    isPlaying.value = true
    isPaused.value = false
    pendingSongField.value = null
    currentSongField.value = null
    pendingNextState = null
    setState('begin')
  }

  function stop() {
    isPlaying.value = false
    isPaused.value = false
    if (audioElement) {
      audioElement.pause()
      audioElement.currentTime = 0
    }
    currentTrack.value = null
    pendingNextState = null
  }
  function setVolume(value) {
  if (audioElement) {
    audioElement.volume = Math.min(1, Math.max(0, value))
  }
}

  function toggleSongsOnly() {
    songsOnlyMode.value = !songsOnlyMode.value
    if (isPlaying.value) {
      stop()
      if (songsOnlyMode.value) {
        isPlaying.value = true
        setState('songs_only')
      } else {
        play()
      }
    }
  }

  return {
    currentState,
    currentTrack,
    isPlaying,
    isPaused,
    history,
    songsOnlyMode,
    play,
    stop,
    togglePause,
    toggleSongsOnly,
    playNow,
    setVolume,
  }
}