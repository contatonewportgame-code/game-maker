import { useEffect, useRef, useCallback, useState } from 'react';
import { getGetLeaderboardQueryKey, useCreateRaceRun, useGetLeaderboard } from '@workspace/api-client-react';
import type { GetLeaderboardParams } from '@workspace/api-client-react';
import { createGhostPlayer, stepGhostPlayer, isGhostDead, loadGhostRecording, isGhostReplayActive } from './ghostPlayer';
import {
  OnlineRaceClient, OpponentInterpolator, advanceRemotePlayer,
  generateRoomCode, createPlayerId, getMultiplayerHost, isOnlineConfigured,
  listPublicRooms, requestQuickPlay,
  DEFAULT_ONLINE_RACE_CONFIG, normalizeRoomConfig,
  ONLINE_COUNTDOWN_MS, ONLINE_OPPONENT_FINISH_TIMEOUT_MS,
  type JoinedPayload, type OnlineRaceHandlers, type OnlineRoomConfig, type PlayerSlot, type PublicRoom, type RaceSnapshot, type RoomVisibility, type RoundResultPayload,
} from './multiplayer';
import { CAPITULO_1_TEXTO } from './capitulo1';
import { CAPITULO_1_TEXTO_EN } from './capitulo1-en';
import { getLang, setLang, t } from './lang';
import type { GameState, Keys, Player, Drone, Platform, Bystander } from './types';
import spriteUrl from '/horacio_transparent_v2.webp';
import runSheetUrl from '/run_sheet_transparent_v2.webp';
import idleUrl from '/idle_transparent_v2.webp';
import jayRunSheetUrl from '/jay_run_sheet_v3.webp';
import jayIdleUrl from '/jay_idle_v3.webp';
import jayCrouchUrl from '/jay_crouch_v3.webp';
import jayJumpSheetUrl from '/jay_jump_sheet_v3.webp';
import jayRollSheetUrl from '/jay_roll_sheet_v3.webp';
import jayClimbSheetUrl from '/jay_climb_sheet_v3.webp';
import coverPneusUrl from '/cover_pneus.webp';
import coverLixeiraUrl from '/cover_lixeira.webp';
import coverCacambaUrl from '/cover_cacamba.webp';
import coverMuretaUrl from '/cover_mureta.webp';
import coverMuretaLargaUrl from '/cover_mureta_larga.webp';
import coverBlocoUrl from '/cover_bloco_concreto.webp';
import coverCaixaUrl from '/cover_caixa_dagua.webp';
import guardWalkSheetUrl from '/guard_walk_sheet.webp';
import manCoatSheetUrl from '/man_coat_sheet.webp';
import guardDownSheetUrl from '/guard_down_sheet.webp';
import jayActionSheetUrl from '/jay_action_sheet_v3.webp';
import guardKillSheetUrl from '/guard_kill_sheet.webp';
import jayShootSheetUrl from '/jay_shoot_sheet_v3.webp';
import jayRunShootSheetUrl from '/jay_run_shoot_sheet_v3.webp';
import jayAimUpUrl from '/jay_aim_up_v3.webp';
import jayAimDiagUrl from '/jay_aim_diag_v3.webp';
import jayCrouchShootUrl from '/jay_crouch_shoot_v3.webp';
import jayJumpShootUrl from '/jay_jump_shoot_v3.webp';
import jayJumpUpUrl from '/jay_jump_up_v3.webp';
import jayJumpDownUrl from '/jay_jump_down_v3.webp';
import palitoIdleUrl from '/palito_idle_v2.webp';
import palitoRunSheetUrl from '/palito_run_sheet_v2.webp';
import palitoCrouchUrl from '/palito_crouch_v2.webp';
import palitoAimUrl from '/palito_aim_v2.webp';
import palitoProneUrl from '/palito_prone_v2.webp';
import palitoCrawlSheetUrl from '/palito_crawl_sheet_v4.webp';
import palitoDownUrl from '/palito_down_v2.webp';
import capanga1IdleUrl from '/capanga1_idle.webp';
import capangamIdleUrl from '/capangam_idle.webp';
import capangapIdleUrl from '/capangap_idle.webp';
import capanga1RunSheetUrl from '/capanga1_run_sheet.webp';
import capangamRunSheetUrl from '/capangam_run_sheet.webp';
import capangapRunSheetUrl from '/capangap_run_sheet.webp';
import capanga1CrouchUrl from '/capanga1_crouch.webp';
import capangamCrouchUrl from '/capangam_crouch.webp';
import capangapCrouchUrl from '/capangap_crouch.webp';
import capanga1AimUrl from '/capanga1_aim.webp';
import capangamAimUrl from '/capangam_aim.webp';
import capangapAimUrl from '/capangap_aim.webp';
import capanga1DownUrl from '/capanga1_down.webp';
import capanga1JumpSheetUrl from '/capanga1_jump_sheet.webp';
import capanga1ThrowSheetUrl from '/capanga1_throw_sheet.webp';
import capanga1KnifeSheetUrl from '/capanga1_knife_sheet_v2.webp';
import capanga1AimDownUrl from '/capanga1_aim_down.webp';
import capanga1JumpDownSheetUrl from '/capanga1_jump_down_sheet.webp';
import capangapJumpSheetUrl from '/capangap_jump_sheet.webp';
import capangapThrowSheetUrl from '/capangap_throw_sheet.webp';
import capangapKnifeSheetUrl from '/capangap_knife_sheet_v2.webp';
import capangapAimDownUrl from '/capangap_aim_down.webp';
import capangapJumpDownSheetUrl from '/capangap_jump_down_sheet.webp';
import capangamJumpSheetUrl from '/capangam_jump_sheet.webp';
import capangamThrowSheetUrl from '/capangam_throw_sheet.webp';
import capangamKnifeSheetUrl from '/capangam_knife_sheet_v2.webp';
import capangamAimDownUrl from '/capangam_aim_down.webp';
import capangamJumpDownSheetUrl from '/capangam_jump_down_sheet.webp';
import torreEstruturaUrl from '/torre_estrutura.webp';
import torreCaixaUrl from '/torre_caixa.webp';
import carroAbandonadoFase1Url from '@assets/carro_abandonado_pixelart_1776652992846.webp';
import capangamDownUrl from '/capangam_down.webp';
import capangapDownUrl from '/capangap_down.webp';
import denteIdleUrl from '/dente_idle.webp';
import denteWalkSheetUrl from '/dente_walk_sheet.webp';
import denteCrouchUrl from '/dente_crouch.webp';
import denteAimUrl from '/dente_aim.webp';
import denteDownUrl from '/dente_down.webp';
import denteWalkSheetV2Url from '/dente_walk_sheet_v2.webp';
import pilarEscombroDenteUrl from '/pilar_escombro_dente.webp';
import prataAimSheetUrl from '/prata_aim_sheet.webp';
import prataHitSheetUrl from '/prata_hit_sheet_v2.webp';
import denteShootSheetUrl from '/dente_shoot_sheet.webp';
import denteHitSheetUrl from '/dente_hit_sheet.webp';
import denteFallSheetUrl from '/dente_fall_sheet.webp';
import jayThrowSheetUrl from '/jay_throw_sheet_v3.webp';
import jayKnifeAimUrl from '/jay_knife_aim_sheet_v2.webp';
import jayKnifeRunUrl from '/jay_knife_run_sheet_v2.webp';
import jayKnifeAimUpUrl from '/jay_knife_aim_up_v2.webp';
import jayKnifeAimDiagUrl from '/jay_knife_aim_diag_v2.webp';
import jayKnifeCrouchUrl from '/jay_knife_crouch_v2.webp';
import jayKnifeJumpUrl from '/jay_knife_jump_v2.webp';
import jayKnifeJumpUpUrl from '/jay_knife_jump_up_v2.webp';
import jayKnifeJumpDownUrl from '/jay_knife_jump_down_v2.webp';
import jayKnifeClimbUrl from '/jay_knife_climb_sheet_v2.webp';
import jayReloadSheetUrl from '/jay_reload_sheet_v3.webp';
import jayReloadCrouchSheetUrl from '/jay_reload_crouch_sheet_v3.webp';
import jayShotgunSheetUrl from '/jay_shotgun_sheet_v3.webp';
import jayShotgunCrouchSheetUrl from '/jay_shotgun_crouch_sheet_v3.webp';
import jayShotgunRunSheetUrl from '/jay_shotgun_run_sheet_v4.webp';
import jayShotgunAimUpSheetUrl from '/jay_shotgun_aimup_sheet_v3.webp';
import jayShotgunJumpSheetUrl from '/jay_shotgun_jump_sheet_v3.webp';
import jayShotgunRollSheetUrl from '/jay_shotgun_roll_sheet_v4.webp';
import jayShotgunClimbSheetUrl from '/jay_shotgun_climb_sheet_v7.webp';
import jaySmgSheetUrl from '/jay_smg_sheet_v3.webp';
import jaySmgCrouchSheetUrl from '/jay_smg_crouch_sheet_v3.webp';
import jaySmgRunSheetUrl from '/jay_smg_run_sheet_v3.webp';
import jaySmgAimUpSheetUrl from '/jay_smg_aimup_sheet_v3.webp';
import jaySmgAimDiagSheetUrl from '/jay_smg_aimdiag_sheet_v3.webp';
import jaySmgJumpSheetUrl from '/jay_smg_jump_sheet_v3.webp';
import jaySmgRollSheetUrl from '/jay_smg_roll_sheet_v3.webp';
import jaySmgClimbSheetUrl from '/jay_smg_climb_sheet_v3.webp';
import palitoReloadSheetUrl from '/palito_reload_sheet_v2.webp';
import palitoReloadProneSheetUrl from '/palito_reload_prone_sheet_v3.webp';
import sniperInimigoSheetUrl from '/sniper_inimigo_sheet_v3.webp';
import jayClimbLadderSheetUrl from '/jay_climb_ladder_sheet_v3.webp';
import palitoClimbLadderSheetUrl from '/palito_climb_ladder_sheet_v2.webp';
import palitoCrateClimbSheetUrl from '/palito_crate_climb_sheet_v3.webp';
import rollSheetUrl from '/roll_sheet_v2.webp';
import jumpSheetUrl from '/jump_sheet_v2.webp';
import diveJumpSheetUrl from '/dive_jump_sheet_v2.webp';
import wallRunSheetUrl from '@assets/Wall_Run_1776005817769.webp';
import mortalSheetUrl from '@assets/mortal_1776009939272.webp';
import subidaSheetUrl from '@assets/subida_1776012458574.webp';
import sideFlipSheetUrl from '@assets/SIDE_FLIP_1776053462942.webp';
import ladderClimbUrl from '@assets/image_1776998047300.webp';
import ladderDescendUrl from '@assets/image_1776998292447.webp';
import fireEscapeFloorUrl from '@assets/image_1776998525637.webp';
import dogGrowlUrl from '@assets/GRUNIDO_1782588705391.mp3';
import dogSheetUrl from '@assets/DOG_1776795245228.webp';
import dogIdleUrl from '@assets/image_1776737992484.webp';
import bystander1Url from '@assets/1b_1777223906240.webp';
import bystander2Url from '@assets/2b_1777223906243.webp';
import bystander3Url from '@assets/image_1778075246986.webp';
import bystander4Url from '@assets/mulher_1778075255529.webp';
import npcHitUrl from '@assets/image_1778079852355.webp';
import standingTireUrl from '@assets/pneu_1776643651883.webp';
import rollingTireUrl from '@assets/pneu2_1776643651884.webp';
import kongVaultStartUrl from '@assets/kong_vault_start_nobg.webp';
import kongVaultAirUrl from '@assets/kong_vault_air_nobg.webp';
import {
  CANVAS_W, CANVAS_H, GROUND_Y, PLAYER_W, PLAYER_H, DRONE_W, DRONE_H,
  PLAYER_MAX_HEALTH, PLAYER_LIVES, SHOOT_COOLDOWN, BULLET_SPEED, CAMERA_LEAD_X, COLORS,
  DIVE_ENERGY_MAX, PLAYER_SPEED, setCanvasW,
} from './constants';
import { generateLevel, generateBuildings, generateWallTestLevel, generateTrainingLevel, markRaceStoryPhysicsBoxes, FIRE_ESCAPES } from './level';
import {
  updatePlayer, updateDrone, updateBullets, updateParticles, spawnParticleHelper,
  updateFallingBoxes, updateFlyingTires, updateDogs, updateBystanders,
  spawnRollingTiresFromHideout,
} from './physics';
import {
  initAudio, playDroneShot, playPistolShot, playPistolReload,
  playShotgunShot, playSmgShot, playSmgReload, playSniperShot, playSniperReload,
  playRifleShot, playKnifeThrow, playKnifeBodyHit, playGrenadeExplosion, playBombExplosion,
  playDryClick, playEnemyPain, playDentePain, playDenteFall, playWeaponPickup,
  playPistolAmmoPickup, playPalitoAmmoBoxPickup, playMedkitPickup,
  playKnifePickup, playMedicinePackagePickup,
  preloadWeaponSounds, stopLongWeaponSounds,
  playHit, playJump, playDoubleJump,
  playLand, playDeath, playCheckpoint, playDogBite, playVictory, playPlim, playBrilho, preloadBrilho,
  playNpcScream, playRealScream, preloadScreams, playBystanderScream, preloadBystanderScreams,
  playTireHit, preloadTireHit,
  playBoxHit, preloadBoxHit,
  playCarHit, preloadCarHit,
  startBeat, stopBeat, crossfadeBeatTo, preloadBeat, resumeAudio, startBeatMP3Forced, playPlayerStep, playJayBreath, playPalitoBreath, playFootstep, preloadFootsteps, playMetalHit, preloadMetalHit,
  setMusicType, getMusicType,
  setMusicVolume, getMusicVolume, duckMusic, setMusicLevelFactor, loadGameSettingsFromServer, persistSfxCategoryVolumes, persistNpcVolumes,
  playCrowdPanic, stopCrowdPanic,
  initDogAmbient, updateDogAmbient, silenceDogAmbient, stopDogAmbient,
  playGritoBuraco, preloadGritoBuraco,
  preloadFase2Ambient, updateFase2Ambient, stopFase2Ambient, playFase2CameraAlarm,
  setFase4Engine, setFase4Siren, playFase4Skid, playFase4Horn,
  playFase4DroneLaser, stopFase4DroneLaser, playCameraOrbitWhoosh,
} from './audio';
import {
  drawSky, drawBuildings, drawAlleyDetails, drawJunkyardBackdrop, drawFireEscapeBuilding, drawFireEscapeFloors, drawGround, drawRiver, drawPotholes, drawShantyVillage, drawStaircase, drawStaircaseBuildingWall, drawHouseAfterStaircase, drawBlockingWall,
  drawStreetBuildings, drawPlatforms, drawFlyingTires, drawTireHideouts,
  drawStartingBackWall, drawPlayer, drawDrone, drawBullets, drawParticles,
  drawHUD, drawControls, drawMenuScreen, drawGameOverScreen, drawPauseScreen, getMenuHitAreas, getPauseHitAreas, getOptionsHitAreas, getGameOverHitAreas,
  drawEditorUI, getMusicVolumeSliderRect, getSfxCategoryVolumeSliderRect, drawDogs, drawBystanders, drawVictoryScreen, getVictoryHitAreas, drawRaceDefeatScreen, drawEndingBuilding,
  drawOptionsScreen, getGuestTintedImage, drawTrainingRoom, drawPlayerPoseEditorHandles, drawHoracioSpriteInfo, drawBystanderInfo, getBystanderPanelLayout,
  getHoracioVolumePanelLayout, drawHoracioVolumePanel,
  computeKongVaultGeom,
  type PlayerPoseKey, type PoseDisplayOverrides, type PlayerRenderGeom, PLAYER_POSE_LABELS,
} from './render';
import { buildSpatialGrid, queryGrid, type SpatialGrid } from './spatialGrid';
import {
  addPlatformCollisionBox,
  removePlatformCollisionBox,
  clampPlatformCollisionOverrides,
  ensurePlatformCollisionBox,
  ensurePlatformCollisionBoxes,
  getPlatformCollisionRect,
  getPlatformCollisionBoxes,
  getPlatformCollisionRects,
  getPlatformCollisionMaxBottom,
  getPlatformCollisionSummary,
  getPlatformGroundClampOffset,
  hasCustomPlatformCollision,
} from './collision';
import {
  createFase2State, updateFase2, drawFase2, debugWarpFase2, fase2AmbientAt,
  type Fase2State, type Fase2Event,
} from './fase2';
import {
  createFase3State, updateFase3, drawFase3, debugWarpFase3,
  DENTE_VOICE0_DURATION, DENTE_VOICE1_DURATION, DENTE_VOICE2_DURATION,
  type Fase3State, type Fase3Event,
} from './fase3';
import { FASE3_VOICE_SRCS } from './fase3-voices';
import {
  createFase4State, updateFase4, drawFase4,
  type Fase4State, type Fase4Event,
} from './fase4';
import {
  createFase4bState, updateFase4b, drawFase4b,
  type Fase4bState,
} from './fase4b';
import {
  createFase4cState, updateFase4c, drawFase4c,
  type Fase4cState,
} from './fase4c';
import type { Fase3VoiceCue } from './fase3';
import { GamepadInput, applyPadKeys, emptyPadKeys, type PadKeys } from './gamepad';

function makePlayer(): Player {
  return {
    x: 100,
    y: GROUND_Y - PLAYER_H,
    vx: 0,
    vy: 0,
    w: PLAYER_W,
    h: PLAYER_H,
    state: 'idle',
    facingRight: true,
    onGround: false,
    touchingWall: false,
    touchingLadder: false,
    onLadder: false,
    ladderCenterX: 0,
    wallX: 0,
    wallTopY: GROUND_Y,
    wallSide: null,
    health: PLAYER_MAX_HEALTH,
    maxHealth: PLAYER_MAX_HEALTH,
    invincible: false,
    invincibleTimer: 0,
    hurtStunTimer: 0,
    rollTimer: 0,
    isRolling: false,
    isClimbing: false,
    animFrame: 0,
    animTimer: 0,
    distanceTraveled: 0,
    coyoteTime: 0,
    peakFallVy: 0,
    fallApexY: 0,
    autoRoll: false,
    diveLandingRoll: false,
    postDiveJumpLocked: false,
    diveEnergy: DIVE_ENERGY_MAX,
    landingRollFrame: 0,
    jumpOriginGroundY: 0,
    landingCrouch: false,
    landingCrouchTimer: 0,
    isCrouching: false,
    forcedCrouch: false,
    isDivejumping: false,
    isWallRunning: false,
    wallRunTimer: 0,
    wallRunOnBox: false,
    wallRunBoxStackCount: 0,
    wallRunBoxStackHeight: 0,
    wallRunBoxClimbAllowed: true,
    isWallFlipping: false,
    wallFlipTimer: 0,
    isWallClimbUp: false,
    wallClimbTimer: 0,
    wallClimbAdjustedDuration: 720,
    wallClimbLiftAmount: 86,
    wallClimbJumpPenalty: 1.0,
    wallClimbStartX: 0,
    wallClimbStartY: 0,
    wallClimbTargetX: 0,
    wallClimbTargetY: 0,
    wallClimbSide: null,
    isWallHanging: false,
    wallHangJumpConsumed: false,
    wallHangQuickJump: false,
    wallLowImpulse: false,
    jumpedFromWall: false,
    wallNoClimbOver: false,
    wallNoHang: false,
    onTictacWall: false,
    tictacJumpConsumed: false,
    jumpCount: 0,
    doubleJumpReady: false,
    isSideFlipping: false,
    sideFlipTimer: 0,
    sideFlipImmune: false,
    killedByFall: false,
    kongVaultPhase: null,
    kongVaultTimer: 0,
    kongVaultLanding: false,
    kongVaultIsObstacle: false,
    kongVaultFromDive:   false,
  };
}

function makeInitialBystanders(): Bystander[] {
  return [
    {
      x: 25970,
      y: GROUND_Y - 140,
      w: 60,
      h: 140,
      vx: 0,
      facingRight: true,
      state: 'sit' as const,
      spriteId: 1 as const,
      animTimer: 0,
      triggerX: 25960,
      fleeDir: 'right' as const,
      fleeSpeed: 4.8,
      deadTimer: 0,
    },
    {
      // Barbudo da direita: virado para a esquerda no frame sentado
      // (parece estar conversando com o NPC à esquerda)
      x: 26090,
      y: GROUND_Y - 140,
      w: 60,
      h: 140,
      vx: 0,
      facingRight: false,
      state: 'sit' as const,
      spriteId: 2 as const,
      animTimer: 0,
      triggerX: 25960,
      fleeDir: 'right' as const,
      fleeSpeed: 3.4,
      deadTimer: 0,
      useHitSprite: true,
    },
    {
      // Senhor mais velho — mais à frente (corre menos, começa na frente)
      x: 28000,
      y: GROUND_Y - 140,
      w: 60,
      h: 140,
      vx: 0,
      facingRight: true,
      state: 'sit' as const,
      spriteId: 3 as const,
      animTimer: 0,
      triggerX: 28000,
      fleeDir: 'right' as const,
      fleeSpeed: 2.8,
      deadTimer: 0,
      deathFrame: 2,
      playerFleeDist: 1100,
    },
    {
      // Mulher jovem — atrás do senhor (corre mais, mas não alcança Horácio)
      x: 27400,
      y: GROUND_Y - 140,
      w: 60,
      h: 140,
      vx: 0,
      facingRight: true,
      state: 'sit' as const,
      spriteId: 4 as const,
      animTimer: 0,
      triggerX: 27400,
      fleeDir: 'right' as const,
      fleeSpeed: 4.5,
      deadTimer: 0,
      deathFrame: 2,
      playerFleeDist: 1100,
    },
  ];
}

function makeDrone(): Drone {
  return {
    x: -80,
    y: GROUND_Y - 200,
    vx: 0,
    vy: 0,
    w: DRONE_W,
    h: DRONE_H,
    shootTimer: SHOOT_COOLDOWN * 1.5,
    propAngle: 0,
    wobble: 0,
    wobbleDir: 1,
    stuckTimer: 0,
    stuckLastX: -80,
    lastFireSide: 0,
    aimTimer: 0,
    ladderAggressive: false,
  };
}

// Runtime physics mutates platform positions (for example when a box falls).
// Always clone the level template before handing it to a game session so a
// destroyed/moved object can never become the next session's starting state.
function clonePlatformSnapshot(snapshot: Platform[]): Platform[] {
  return snapshot.map((p) => ({
    ...p,
    collisionBoxes: p.collisionBoxes
      ? p.collisionBoxes.map((b) => ({
          ...b,
          slopeTop: b.slopeTop ? { ...b.slopeTop } : undefined,
        }))
      : undefined,
  })) as Platform[];
}

const CONTROLS_H = 68; // px reserved below canvas for mobile buttons
const RACE_RIVAL_START_X = 140; // uma passada à frente do jogador (x=100)
// Deslocamento VISUAL do rival online: os dois jogadores nascem no
// mesmo x (≈100) e o rival ficava exatamente atrás do jogador local na
// largada. Ele é desenhado uma passada à frente — só no visual. A
// posição real dele não muda, então física, drone, seta de distância e
// placar não são afetados.
const ONLINE_RIVAL_DRAW_OFFSET_X = 40;
const RACE_LEADER_SWITCH_MARGIN = 48;
const EDITOR_DELETED_PLATFORMS_STORAGE_KEY = 'pursuit-deleted-platforms-v1';
const EDITOR_CUSTOM_SPRITES_STORAGE_KEY = 'pursuit-custom-sprites-v1';

function getRaceLeaderProgress(player: Player): number {
  const playerCenterX = player.x + player.w / 2;
  const escapeIndex = FIRE_ESCAPES.findIndex((escape) =>
    playerCenterX > escape.PLAT_X - 20 &&
    playerCenterX < escape.PLAT_X + escape.PLAT_W + 20 &&
    player.y < GROUND_Y - 60,
  );

  if (escapeIndex >= 0) {
    // Na escada, a altura é o progresso: quanto menor o Y, mais à frente.
    // O WALL_X mantém a ordem entre prédios diferentes.
    const escape = FIRE_ESCAPES[escapeIndex];
    return escape.WALL_X + Math.max(0, GROUND_Y - player.y);
  }

  return player.x;
}

function getRaceLeader(
  player: Player,
  rival: Player,
  previousLeader: 'player' | 'rival' = 'player',
): Player {
  const playerAlive = player.state !== 'dead';
  const rivalAlive = rival.state !== 'dead';

  if (playerAlive && rivalAlive) {
    const playerProgress = getRaceLeaderProgress(player);
    const rivalProgress = getRaceLeaderProgress(rival);
    if (previousLeader === 'rival') {
      return playerProgress > rivalProgress + RACE_LEADER_SWITCH_MARGIN ? player : rival;
    }
    return rivalProgress > playerProgress + RACE_LEADER_SWITCH_MARGIN ? rival : player;
  }

  return rivalAlive ? rival : player;
}

function getPlatformKey(platform: Platform): string {
  return `${platform.type}:${platform.x}:${platform.y}:${platform.w}:${platform.h}:${Math.round(platform.rotation ?? 0)}`;
}

// These junkyard boxes are part of the permanent level layout. Older editor
// sessions may have stored deletion keys for their former positions; those
// stale local entries must not hide the restored source-level boxes.
function isPermanentJunkyardBox(platform: Platform): boolean {
  return platform.type === 'box' &&
    platform.x >= 12400 &&
    platform.x <= 12650 &&
    platform.w === 65 &&
    platform.h === 55;
}

function isEditorPointInsidePlatform(wx: number, wy: number, platform: Platform): boolean {
  // True balconies (sacadas) draw a 72px window above plat.y — include that in the hit area
  const isSacada = platform.type === 'platform' && platform.y <= GROUND_Y - 70 && platform.h > 20;
  const topY = isSacada ? platform.y - 72 : platform.y;
  return wx >= platform.x && wx <= platform.x + platform.w && wy >= topY && wy <= platform.y + platform.h;
}

function isEditorPointInsideCollision(wx: number, wy: number, platform: Platform): boolean {
  return getPlatformCollisionRects(platform).some((hit) =>
    wx >= hit.x && wx <= hit.x + hit.w && wy >= hit.y && wy <= hit.y + hit.h
  );
}

function loadDeletedPlatformKeys(): Set<string> {
  try {
    const raw = window.localStorage.getItem(EDITOR_DELETED_PLATFORMS_STORAGE_KEY);
    const keys = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(keys) ? keys.filter((key): key is string => typeof key === 'string') : []);
  } catch {
    return new Set();
  }
}

function saveDeletedPlatformKeys(keys: Set<string>): void {
  window.localStorage.setItem(EDITOR_DELETED_PLATFORMS_STORAGE_KEY, JSON.stringify([...keys]));
}

function applyDeletedPlatformKeys(platforms: Platform[], keys: Set<string>): Platform[] {
  return platforms.filter((platform) =>
    platform.type === 'ground' ||
    isPermanentJunkyardBox(platform) ||
    !keys.has(getPlatformKey(platform))
  );
}

function loadCustomSpritePlatforms(): Platform[] {
  try {
    const raw = window.localStorage.getItem(EDITOR_CUSTOM_SPRITES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((platform): platform is Platform =>
      platform &&
      platform.type === 'sprite' &&
      typeof platform.x === 'number' &&
      typeof platform.y === 'number' &&
      typeof platform.w === 'number' &&
      typeof platform.h === 'number' &&
      typeof platform.customSpriteName === 'string' &&
      typeof platform.customSpriteDataUrl === 'string'
    );
  } catch {
    return [];
  }
}

/** Returns a warning message if the storage quota was exceeded, null otherwise. */
function saveCustomSpritePlatforms(platforms: Platform[]): string | null {
  const customSprites = platforms.filter((platform) => platform.type === 'sprite');
  try {
    window.localStorage.setItem(EDITOR_CUSTOM_SPRITES_STORAGE_KEY, JSON.stringify(customSprites));
    return null;
  } catch (e) {
    if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
      // Fallback: salvar somente sprites já enviados ao servidor (URLs pequenas, sem base64)
      const serverSprites = customSprites.filter(
        (p) => typeof p.customSpriteDataUrl === 'string' && p.customSpriteDataUrl.startsWith('/sprites/')
      );
      try {
        window.localStorage.setItem(EDITOR_CUSTOM_SPRITES_STORAGE_KEY, JSON.stringify(serverSprites));
      } catch {
        // Nem mesmo sprites do servidor cabem — limpa a chave para não corromper
        try { window.localStorage.removeItem(EDITOR_CUSTOM_SPRITES_STORAGE_KEY); } catch { /* noop */ }
      }
      const dropped = customSprites.length - serverSprites.length;
      const msg = `⚠️ ARMAZENAMENTO CHEIO — ${dropped} sprite(s) local(is) não foram salvos. Use 📁 GALERIA para persistir no servidor.`;
      console.warn('[pursuit] localStorage quota exceeded:', msg);
      return msg;
    }
    return null;
  }
}

// Remove white/near-white background from a sprite sheet exported without transparency.
// Uses perceptual brightness so anti-aliased edges fade out smoothly instead of leaving a white fringe.
function stripWhiteBackground(src: HTMLImageElement, erodeEdge = false, removeGlobalWhite = false, erodeStrength = 0.75): HTMLImageElement {
  const canvas = document.createElement('canvas');
  canvas.width  = src.naturalWidth;
  canvas.height = src.naturalHeight;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(src, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const px = imageData.data;
  const W = canvas.width;
  const H = canvas.height;

  // Decide se um pixel pertence ao fundo branco externo
  const isBg = (i: number): boolean => {
    const a = px[i + 3];
    if (a < 10) return true; // já transparente
    const r = px[i], g = px[i + 1], b = px[i + 2];
    const brightness  = r * 0.299 + g * 0.587 + b * 0.114;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const saturation  = maxC > 0 ? (maxC - minC) / maxC : 0;
    return brightness > 200 && saturation < 0.18;
  };

  // BFS flood-fill a partir de todas as bordas para encontrar fundo externo
  const visited = new Uint8Array(W * H);
  const queue: number[] = [];
  const seed = (x: number, y: number) => {
    const pos = y * W + x;
    if (visited[pos]) return;
    if (!isBg(pos * 4)) return;
    visited[pos] = 1;
    queue.push(pos);
  };
  for (let x = 0; x < W; x++) { seed(x, 0); seed(x, H - 1); }
  for (let y = 0; y < H; y++) { seed(0, y); seed(W - 1, y); }

  let head = 0;
  while (head < queue.length) {
    const pos = queue[head++];
    const y   = Math.floor(pos / W);
    const x   = pos % W;
    const neighbors = [
      y > 0     ? pos - W : -1,
      y < H - 1 ? pos + W : -1,
      x > 0     ? pos - 1 : -1,
      x < W - 1 ? pos + 1 : -1,
    ];
    for (const n of neighbors) {
      if (n < 0 || visited[n]) continue;
      if (isBg(n * 4)) { visited[n] = 1; queue.push(n); }
    }
  }

  // Apaga somente os pixels do fundo externo (visitados), com fade suave nas bordas
  for (let pos = 0; pos < W * H; pos++) {
    if (!visited[pos]) continue;
    const i = pos * 4;
    const r = px[i], g = px[i + 1], b = px[i + 2];
    const brightness = r * 0.299 + g * 0.587 + b * 0.114;
    const t = Math.min(1, Math.max(0, (brightness - 160) / 80));
    px[i + 3] = Math.round((1 - t) * px[i + 3]);
  }

  // Erosão suave de 1px: reduz levemente o alpha de pixels claros na borda do personagem
  if (erodeEdge) {
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const pos = y * W + x;
        if (visited[pos]) continue; // já é fundo
        const ns = [
          y > 0     ? pos - W : -1,
          y < H - 1 ? pos + W : -1,
          x > 0     ? pos - 1 : -1,
          x < W - 1 ? pos + 1 : -1,
        ];
        if (!ns.some(n => n >= 0 && visited[n])) continue; // não está na borda
        const i = pos * 4;
        const brightness = px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114;
        if (brightness > 150) {
          const fade = Math.min(1, (brightness - 150) / 70);
          px[i + 3] = Math.round(px[i + 3] * (1 - fade * erodeStrength));
        }
      }
    }
  }

  // Remove global white: apaga pixels brancos enclausurados (ex: buraco central do pneu)
  // que o BFS não consegue alcançar por serem circundados pelo sprite
  if (removeGlobalWhite) {
    for (let pos = 0; pos < W * H; pos++) {
      if (visited[pos]) continue; // já removido pelo BFS
      const i = pos * 4;
      if (px[i + 3] < 10) continue; // já transparente
      const r = px[i], g = px[i + 1], b = px[i + 2];
      const brightness = r * 0.299 + g * 0.587 + b * 0.114;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const saturation = maxC > 0 ? (maxC - minC) / maxC : 0;
      if (brightness > 200 && saturation < 0.18) {
        const t = Math.min(1, Math.max(0, (brightness - 160) / 80));
        px[i + 3] = Math.round((1 - t) * px[i + 3]);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  const out = new Image();
  out.src = canvas.toDataURL('image/png');
  return out;
}

function stripBlackBackground(src: HTMLImageElement): HTMLImageElement {
  const canvas = document.createElement('canvas');
  canvas.width = src.naturalWidth;
  canvas.height = src.naturalHeight;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(src, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const px = imageData.data;
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i], g = px[i + 1], b = px[i + 2];
    const brightness = r * 0.299 + g * 0.587 + b * 0.114;
    if (brightness < 32) {
      px[i + 3] = Math.round((brightness / 32) * px[i + 3]);
    }
  }
  ctx.putImageData(imageData, 0, 0);
  const out = new Image();
  out.src = canvas.toDataURL('image/png');
  return out;
}

// Remove fundo escuro e dessaturado (cinza-escuro/preto) preservando cores saturadas (roupas azuis etc.)
function stripPureBlackExact(src: HTMLImageElement): HTMLImageElement {
  const canvas = document.createElement('canvas');
  canvas.width = src.naturalWidth;
  canvas.height = src.naturalHeight;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(src, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const px = imageData.data;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i] < 10 && px[i + 1] < 10 && px[i + 2] < 10) {
      px[i + 3] = 0;
    }
  }
  ctx.putImageData(imageData, 0, 0);
  const out = new Image();
  out.src = canvas.toDataURL('image/png');
  return out;
}

function stripPureBlackBackground(src: HTMLImageElement): HTMLImageElement {
  const canvas = document.createElement('canvas');
  canvas.width = src.naturalWidth;
  canvas.height = src.naturalHeight;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(src, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const px = imageData.data;
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i], g = px[i + 1], b = px[i + 2];
    const brightness = r * 0.299 + g * 0.587 + b * 0.114;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    // Saturação: quão longe de cinza puro (0 = cinza, 1 = cor pura)
    const saturation = maxC > 0 ? (maxC - minC) / maxC : 0;
    // Remove pixel se for escuro (brilho < 36) E pouco saturado (< 0.40)
    // Preserva pixels saturados (roupas azuis, pele, detalhes coloridos)
    if (brightness < 36 && saturation < 0.40) {
      px[i + 3] = 0;
    }
  }
  ctx.putImageData(imageData, 0, 0);
  const out = new Image();
  out.src = canvas.toDataURL('image/png');
  return out;
}

function stripBlackAndWhiteBackground(src: HTMLImageElement): HTMLImageElement {
  const canvas = document.createElement('canvas');
  canvas.width = src.naturalWidth;
  canvas.height = src.naturalHeight;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(src, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const px = imageData.data;
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i], g = px[i + 1], b = px[i + 2];
    const brightness = r * 0.299 + g * 0.587 + b * 0.114;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const saturation = maxC > 0 ? (maxC - minC) / maxC : 0;
    if (brightness < 32) {
      px[i + 3] = Math.round((brightness / 32) * px[i + 3]);
    } else if (brightness > 82 && saturation < 0.28) {
      const t = Math.min(1, (brightness - 82) / 138);
      px[i + 3] = Math.round((1 - t) * px[i + 3]);
    }
  }
  ctx.putImageData(imageData, 0, 0);
  const out = new Image();
  out.src = canvas.toDataURL('image/png');
  return out;
}

function stripEditorSpriteBackground(src: HTMLImageElement): HTMLImageElement {
  const canvas = document.createElement('canvas');
  canvas.width = src.naturalWidth;
  canvas.height = src.naturalHeight;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(src, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const px = imageData.data;
  const w = canvas.width;
  const h = canvas.height;

  // Se a imagem já tem transparência nas bordas/cantos, ela já tem fundo removido —
  // retorna direto sem processar para não danificar o sprite.
  const sampleCorners = [
    0,
    (w - 1) * 4,
    (h - 1) * w * 4,
    ((h - 1) * w + (w - 1)) * 4,
  ];
  const alreadyHasAlpha = sampleCorners.some(i => px[i + 3] < 200);

  // Conta quantos pixels totais já são transparentes
  let transparentCount = 0;
  for (let i = 3; i < px.length; i += 4) {
    if (px[i] < 200) transparentCount++;
  }
  const totalPixels = w * h;
  const transparentRatio = transparentCount / totalPixels;

  // Se já tem transparência significativa (>2% dos pixels), usa como está
  if (alreadyHasAlpha || transparentRatio > 0.02) {
    const out = new Image();
    out.src = src.src;
    return out;
  }

  // Caso contrário, faz flood-fill das bordas para remover fundo sólido
  // Usa o pixel do canto superior-esquerdo como cor de referência do fundo
  const bgR = px[0], bgG = px[1], bgB = px[2];
  const isBg = (idx: number) => {
    const dr = Math.abs(px[idx] - bgR);
    const dg = Math.abs(px[idx + 1] - bgG);
    const db = Math.abs(px[idx + 2] - bgB);
    return dr + dg + db < 60;
  };
  const queue: number[] = [];
  const seen = new Uint8Array(w * h);
  const push = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const p = y * w + x;
    if (seen[p]) return;
    const idx = p * 4;
    if (!isBg(idx)) return;
    seen[p] = 1;
    queue.push(p);
  };
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }
  while (queue.length) {
    const p = queue.pop()!;
    const idx = p * 4;
    px[idx + 3] = 0;
    const x = p % w;
    const y = Math.floor(p / w);
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
  ctx.putImageData(imageData, 0, 0);
  const out = new Image();
  out.src = canvas.toDataURL('image/png');
  return out;
}

// Só é "celular" se o ponteiro principal for o dedo (coarse). Notebook
// com tela touch tem maxTouchPoints > 0 mas ponteiro principal é o
// mouse (fine) — antes ele entrava no modo celular com direcionais.
// Exige dedo como ponteiro principal E nenhum mouse/trackpad: se há
// qualquer ponteiro fino disponível, é computador — sem exceção.
const isTouchDevice = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(pointer: coarse)').matches === true &&
  window.matchMedia?.('(any-pointer: fine)').matches !== true;

// Largura lógica do canvas conforme a proporção da área do jogo
// (altura lógica fixa em 500). Clamp 700–1200: abaixo de 700 o menu não
// cabe; acima de 1200 a câmera mostraria uma faixa absurda do cenário.
// Celular na horizontal vira um "mini game": faixas laterais reservadas
// para o direcional (esquerda) e o botão PULAR (direita), fora da tela
// do jogo. A largura lógica da fase é a mesma do PC (ver computeLogicalW).
// Faixa esquerda mais larga que a direita: a tela do jogo fica um
// pouquinho para a direita e a ponta do dedão do direcional ganha folga.
const TOUCH_LEFT_W = 190;
const TOUCH_RIGHT_W = 130;
function getGameArea() {
  if (isTouchDevice() && window.innerWidth > window.innerHeight) {
    return {
      w: Math.max(320, window.innerWidth - TOUCH_LEFT_W - TOUCH_RIGHT_W),
      h: window.innerHeight,
      touch: true,
    };
  }
  return { w: window.innerWidth, h: window.innerHeight - CONTROLS_H, touch: false };
}

function computeLogicalW() {
  const area = getGameArea();
  const areaH = Math.max(1, area.h);
  const w = Math.round(CANVAS_H * area.w / areaH);
  // Celular mostra a MESMA largura de fase do PC (Cris,
  // 2026-12-27: 'deve aparecer tudo como o modo pra pc'): piso
  // 960, a largura lógica típica do PC em tela cheia — antes o
  // teto 800/piso 640 cortava as laterais da fase em relação ao
  // PC. A altura lógica (500) já aparecia inteira; com a largura
  // maior a escala cai e sobram faixas pretas em cima/embaixo,
  // sem distorção e sem cortar nada.
  return area.touch
    ? Math.min(1200, Math.max(960, w))
    : Math.min(1200, Math.max(700, w));
}

function getScale() {
  const area = getGameArea();
  const scaleX = area.w / CANVAS_W;
  const scaleY = area.h / CANVAS_H;
  // Sem teto de 1x: em telas grandes o jogo cresce até caber na janela.
  // Com a largura lógica adaptada, a escala preenche a área exatamente
  // dentro do clamp — sem barras pretas e sem distorção.
  return Math.min(scaleX, scaleY);
}

// Cache de gradientes de poças do chão — keyed por worldX*10000+platY
// As poças são determinísticas (mesma posição = mesmo gradiente), nunca mudam
const _puddleGradCache = new Map<number, CanvasGradient>();

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gsRef = useRef<GameState | null>(null);
  const keysRef = useRef<Keys>({ left: false, right: false, up: false, down: false, space: false, shift: false, z: false, c: false, dive: false });
  // Controle USB/gamepad: alimenta o mesmo keysRef e as mesmas bordas do
  // teclado. kbKeysRef espelha só o teclado, para soltar um botão do
  // controle (ou desconectar) não apagar uma tecla segurada no teclado.
  const kbKeysRef = useRef<PadKeys>(emptyPadKeys());
  const padInputRef = useRef(new GamepadInput());
  const padKeysRef = useRef<PadKeys>(emptyPadKeys());
  const [padNotice, setPadNotice] = useState<string | null>(null);
  const padNoticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // ?rolllog=1 — gravador de diagnóstico do rolamento: R inicia/para e baixa
  // um JSON com comandos + estado do Prata quadro a quadro.
  const rollLogRef = useRef<{ on: boolean; frames: any[] }>({ on: false, frames: [] });
  const playerFlashTimerRef = useRef(0); // ms — flash verde no jogador (dive roll / side flip)
  const playerFlashCanvasRef = useRef<HTMLCanvasElement | null>(null); // offscreen para flash corpo inteiro
  const playerDiveFlashPlayedRef = useRef(false); // flag one-shot: evita re-disparo do dive roll enquanto isDivejumping continua true
  const diveCompletedRef     = useRef(false);      // dive roll concluído na sala de treino — exibe ✓ permanente
  const sideFlipCompletedRef = useRef(false);      // side flip concluído na sala de treino — exibe ✓ permanente
  const wallRunWasActiveRef = useRef(false);       // true enquanto/após wall run no muro de treino — dispara flash ao entrar em jump/fall
  const ticTacPhase1Ref    = useRef(false);        // true após tocar parede 1 do tic-tac — espera saída em wallflip da parede 2
  const pitFallSoundPlayedRef = useRef(false);
  const spaceJustPressed = useRef(false);
  const enterJustPressed = useRef(false);
  const escJustPressed = useRef(false);
  const pauseSelection = useRef(0); // 0 = continuar, 1 = menu inicial
  // Pausa da Fase 3 é a MESMA da Fase 1 (Cris, 2026-12-22): ESC
  // congela a fase com o menu de pausa por cima, sem perder o
  // progresso — sair p/ o menu só pela opção do menu de pausa.
  const pausedFromRef = useRef<'playing' | 'fase3' | 'fase4'>('playing');
  const pauseDownJustPressed = useRef(false);
  const pauseUpJustPressed = useRef(false);
  const raceLeftJustPressed = useRef(false);
  const raceRightJustPressed = useRef(false);
  const lastJumpPressTime = useRef(0);
  const lastDownPressTime = useRef(0);
  const DIVE_COMBO_WINDOW = 420;
  const editorJustPressed = useRef(false);
  const editorSpawnJustPressed = useRef(false);
  const editorDeleteBoxJustPressed = useRef(false);
  const zJustPressed = useRef(false);
  const gJustPressed = useRef(false);
  const rJustPressed = useRef(false);
  const swapJustPressedRef = useRef(false); // Fase 3: X troca Jay ⇄ Palito (C atira)
  const isRecordingRef = useRef(false);
  const playerRecordingBufferRef = useRef<Keys[]>([]);
  const playerRecordingStartPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const ghostReplayFramesRef = useRef<Keys[] | null>(null);
  const ghostPlayerRef = useRef<Player | null>(null);
  const ghostEnabledRef = useRef(false);
  const racePlayerRef = useRef<Player | null>(null);
  const raceDroneLeaderRef = useRef<'player' | 'rival'>('player');
  const raceDroneTargetRef = useRef<Player | null>(null);
  const raceRoundWinnerRef = useRef<'player' | 'rival' | null>(null);
  const raceRoundLoserXRef = useRef(80);
  const raceInterRoundTransitionRef = useRef(false);
  const raceCheckpointXRef = useRef(0);
  const raceReplayArmedRef = useRef(false);
  const raceTictacSnapDoneRef = useRef(false);
  const raceMenuOpenRef = useRef(false);
  const raceFocusRef = useRef(0);
  // Submenu do Modo História (Fase 1 / Fase 2), mesmo padrão do submenu CPU
  const storyMenuOpenRef = useRef(false);
  const storyFocusRef = useRef(0);
  // Coluna do foco na seleção: 0 = fase (jogar), 1 = pílula de bastidores.
  const storyFocusColRef = useRef(0);
  // Fase 2 — Sangue Frio: estado próprio (precedente = sala de treino)
  const fase2Ref = useRef<Fase2State | null>(null);
  const fase2LaserPrevRef = useRef<{ index: number; active: boolean; enabled: boolean } | null>(null);
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has('rolllog')) return;
    const raw: Record<string, boolean> = {};
    const badge = document.createElement('div');
    badge.textContent = 'ROLLLOG: aperte R para gravar';
    badge.style.cssText = 'position:fixed;top:8px;left:8px;z-index:99999;background:#111;color:#fff;padding:6px 10px;font:14px monospace;border-radius:6px;pointer-events:none';
    document.body.appendChild(badge);
    const onKey = (e: KeyboardEvent) => {
      raw[e.code] = e.type === 'keydown';
      if (e.code !== 'KeyR' || e.repeat || e.type !== 'keydown') return;
      const rec = rollLogRef.current;
      if (!rec.on) { rec.on = true; rec.frames = []; badge.textContent = '● GRAVANDO — R para parar e baixar'; badge.style.color = '#ff5555'; return; }
      rec.on = false;
      badge.textContent = 'ROLLLOG: aperte R para gravar'; badge.style.color = '#fff';
      const blob = new Blob([JSON.stringify(rec.frames)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'rolllog.json';
      a.click();
      URL.revokeObjectURL(a.href);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    const iv = window.setInterval(() => {
      const rec = rollLogRef.current;
      if (!rec.on) return;
      const gs = gsRef.current;
      const f2 = fase2Ref.current;
      const pl: any = f2 ? f2.player : gs?.player;
      if (!pl) return;
      rec.frames.push({
        t: Math.round(performance.now()),
        phase: f2 ? 'fase2' : gs?.gamePhase,
        keys: {
          left: !!(raw.ArrowLeft || raw.KeyA),
          right: !!(raw.ArrowRight || raw.KeyD),
          down: !!(raw.ArrowDown || raw.KeyS),
          up: !!(raw.ArrowUp || raw.KeyW),
          space: !!raw.Space,
        },
        x: Math.round(pl.x), y: Math.round(pl.y),
        vx: Math.round(pl.vx * 10) / 10, vy: Math.round(pl.vy * 10) / 10,
        state: pl.state, rolling: !!pl.isRolling,
        rollTimer: Math.round(pl.rollTimer || 0),
        crouch: !!pl.isCrouching, forcedCrouch: !!pl.forcedCrouch,
        heldMs: Math.round(pl.rollKeyHeldMs || 0),
        ground: !!pl.onGround,
      });
    }, 16);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); window.clearInterval(iv); badge.remove(); };
  }, []);
  const fase2ClickRef = useRef<{ x: number; y: number } | null>(null);
  // Fase 3 (cap. 5) — estado próprio, mesmo padrão da fase 2
  const fase3Ref = useRef<Fase3State | null>(null);
  const fase4Ref = useRef<Fase4State | null>(null);
  // Exemplo de câmera 3/4 da Fase 4 (?fase4=1&cam=34): estado próprio,
  // fora da seleção; a Fase 4 lateral segue padrão e intocada.
  const fase4bRef = useRef<Fase4bState | null>(null);
  // Exemplo Road Rash da Fase 4 (?fase4=1&cam=rr): pseudo-3D só na pista,
  // direto na perseguição, fora da seleção; lateral e 3/4 intocados.
  const fase4cRef = useRef<Fase4cState | null>(null);
  const fase3MusicRef = useRef<'battleground' | 'dente' | 'silenced'>('battleground');
  // Mira manual do Palito sniper (Fase 3): mouse/cursor no canvas,
  // clique p/ atirar, analógico direito do controle.
  // O mouse é ALTERNATIVA ao C (Cris, 2026-12-21): botão esquerdo
  // SEGURADO é o gatilho em nível, igual ao C segurado — um clique
  // um tiro, segurar repete só na cadência do ferrolho (0,9s), e
  // clique durante o ferrolho ou andando não se perde (dispara ao
  // liberar/parar, como o C). Antes era só a borda do mousedown e
  // ainda dependia de matchMedia('(pointer: fine)'), que falha em
  // aparelho híbrido (primário coarse com mouse plugado).
  const fase3AimRef = useRef<{ x: number; y: number } | null>(null);
  const fase3MouseHeldRef = useRef(false);
  // Clique que só traz a janela p/ frente não atira: blur marca, o
  // primeiro pointerdown de mouse depois só foca (tecla limpa a marca)
  const fase3WindowBlurredRef = useRef(false);
  const fase3AimStickRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  // Direcional próprio da mira do Palito no celular (Cris,
  // 2026-12-21): acima do direcional de andar, só com ele ativo.
  const fase3TouchAimRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  // Faca da Jay (Cris, 2026-12-22): borda do arremesso — clique do
  // mouse com ela ativa, tecla F, botão FACA do celular, R2 do
  // controle. Uma faca só; a mira reusa mouse/direcional/analógico.
  const knifeJustPressedRef = useRef(false);
  // Mira da faca só com o mouse mexendo (Cris, 2026-12-22):
  // mouseMoved = mexeu desde o passo anterior; knifeClick =
  // clique do mouse com a Jay ativa (separado do F/FACA/R2 p/
  // clique com a retícula escondida só revelar, sem arremessar).
  const fase3MouseMovedRef = useRef(false);
  const knifeClickRef = useRef(false);
  // ── Corrida 1v1 ao vivo (Cloudflare PartyServer) ───────────────────────
  // racePlayerRef vira o oponente remoto quando onlineActiveRef está ligado:
  // a posição vem da rede (OpponentInterpolator), nunca da IA do fantasma.
  const onlineClientRef = useRef<OnlineRaceClient | null>(null);
  const onlineSlotRef = useRef<PlayerSlot | null>(null);
  const onlineActiveRef = useRef(false);
  const onlineFinishedRef = useRef(false);
  const onlineAwaitingResultRef = useRef(false);
  const onlineSeriesRef = useRef(false);
  const onlineInterpolatorRef = useRef(new OpponentInterpolator());
  // Config da sala online (a do criador): aplicada nas refs da corrida
  // quando o segundo jogador entra, e usada na largada de cada round.
  const onlineRoomConfigRef = useRef<OnlineRoomConfig>({ ...DEFAULT_ONLINE_RACE_CONFIG });
  // Config local de corrida do jogador (a do submenu), guardada ao entrar
  // numa sala e devolvida ao sair: a config da sala vale só para aquela
  // sala — sem isso, entrar numa sala sobrescrevia a config local do
  // jogador (o submenu passava a mostrar a config da sala depois do join).
  const savedLocalRaceConfigRef = useRef<OnlineRoomConfig | null>(null);
  // Placar da série online (vitórias minhas e do oponente). Sobrevive ao
  // resetGame de cada round; zera quando a série acaba (vitória/derrota).
  const onlineSeriesWinsRef = useRef({ me: 0, opponent: 0 });
  const onlineOpponentFinishedAtRef = useRef<number | null>(null);
  const onlineLastSnapshotSentRef = useRef(0);
  const onlinePlayerIdRef = useRef<string>(createPlayerId());
  const onlineOpponentNicknameRef = useRef<string | null>(null);
  const onlinePanelOpenRef = useRef(false);
  // ── Navegador de salas: entrei numa sala pública ou criei uma. ──────
  // onlineRoomPublicRef: a sala em que estou é pública (aparece na
  // lista; a espera não mostra código). onlineWaitingCreatorRef: eu
  // criei a sala em que estou esperando (sou eu que renovo o registro
  // dela com heartbeat enquanto espero). roomHeartbeatRef: o intervalo
  // do heartbeat (45 s). onlineJoinFromListRef: o join atual veio de um
  // card da lista — se a sala encheu nesse meio tempo, o erro volta
  // para a lista em vez do lobby.
  const onlineRoomPublicRef = useRef(false);
  const onlineWaitingCreatorRef = useRef(false);
  const onlineJoinFromListRef = useRef(false);
  const roomHeartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // ── Reconexão pós-resultado: o servidor reenvia 'joined' com a fase
  // atual; sem a chave abaixo, o resultado seria processado duas vezes
  // (a série contaria a vitória em dobro). A chave zera a cada largada.
  const onlineProcessedResultKeyRef = useRef<string | null>(null);
  // ── Retry do join pela lista: a 1ª tentativa pode falhar por
  // transitório (a 2ª, idêntica, funcionou no teste) — tenta de novo
  // uma vez antes de mostrar o erro. Guarda a sala e a função de
  // retry; leaveOnline/closeOnlinePanel limpam, para não entrar numa
  // sala depois que o jogador já saiu.
  const onlineListJoinRoomRef = useRef<PublicRoom | null>(null);
  const onlineListJoinRetriesRef = useRef(0);
  const onlineListJoinRetryRef = useRef<(() => void) | null>(null);
  const raceDroneEnabledRef = useRef(true);
  // Checkpoints na corrida começam sempre selecionados como sim, mas a
  // opção de escolher não continua no menu.
  const raceCheckpointsEnabledRef = useRef(true);
  const raceRoundTargetRef = useRef<1 | 2 | 3>(1);
  const ghostSpawnRef = useRef<{ x: number; y: number }>({ x: 100, y: 0 });
  const ghostTrailRef = useRef<{ x: number; y: number; d: string }[]>([]);
  const ghostLastDecisionRef = useRef<string>('IDLE');
  const ghostDeathMarkersRef = useRef<{ x: number; y: number }[]>([]);
  const ghostTrailTickRef = useRef(0);
  const ghostAutoReplayArmedRef = useRef(false);  // true = recording já foi auto-disparado nesta run
  const ghostAutoReplayDataRef  = useRef<Keys[] | null>(null); // frames pré-carregados para piloto automático (separado do ghostReplayFramesRef)
  const ghostAutoReplayStartXRef = useRef<number>(31100);   // startX da gravação — disparo preciso
  const ghostAutoReplayStartYRef = useRef<number>(360);     // startY da gravação — snap de posição
  // Detecção de "travado" (sem morrer) — captura trail p/ análise mesmo quando o
  // ghost fica preso contra um obstáculo em vez de cair e reiniciar. Sem isso,
  // travamentos intermitentes (ex: muro pós-escadaria x:31676) nunca geram dado
  // porque só salvávamos o trail na morte.
  const ghostStuckXRef = useRef(0);
  const ghostStuckTimeRef = useRef(0);
  const ghostStuckSavedRef = useRef(false);
  // Checkpoint próprio do ghost — atualizado quando ELE passa pelo trigger, não o jogador
  const ghostCheckpointXRef = useRef(0);
  const ghostCp1PassedRef = useRef(false); // passou x>21720
  const ghostCp2PassedRef = useRef(false); // passou x>30598
  // Snap determinístico do tic-tac: normaliza vx/vy/y/jumpCount do ghost
  // antes da parede noHang (x:36321) para o mesmo estado independente da distância ao jogador.
  const ghostTictacSnapDoneRef = useRef(false);
  const editorDroneEnabledRef = useRef(false);
  const editorTestModeRef = useRef(false);
  const optionsJustPressed = useRef(false);
  const showOptionsRef = useRef(false);
  const droneSkinRef = useRef<number>(
    (() => {
      try { return Math.min(4, Math.max(0, Number(localStorage.getItem('pursuit_drone_skin')) || 0)); }
      catch { return 0; }
    })(),
  );
  const optionsViewRef = useRef<'main' | 'drones' | 'music'>('main');
  const pendingDroneSkinRef = useRef(0);
  const cycleDroneSkin = (dir: number) => {
    pendingDroneSkinRef.current = (pendingDroneSkinRef.current + dir + 5) % 5;
  };
  const confirmDroneSkin = () => {
    droneSkinRef.current = pendingDroneSkinRef.current;
    try { localStorage.setItem('pursuit_drone_skin', String(droneSkinRef.current)); } catch { /* ignore */ }
    optionsViewRef.current = 'main';
  };
  const trainingJustPressed = useRef(false);
  const trainingPlatformsRef = useRef<Platform[]>(generateTrainingLevel());
  const musicTypeRef = useRef<ReturnType<typeof getMusicType>>(getMusicType());
  const musicVolumeRef = useRef<number>(getMusicVolume());
  const musicVolumeDragRef = useRef(false);
  const wasPausedRef = useRef(false);
  // Timer de passada do Horácio — inicia cheio para o 1º passo disparar imediatamente
  const playerStepTimerRef = useRef(650);
  // Respiração correndo nas Fases 2/3 (Cris, 2026-12-27): um timer por
  // personagem; cheio = 1º ofego imediato ao começar a correr.
  const breathTimersRef = useRef<Record<string, number>>({});
  // Passos correndo nas três fases (Cris, 2026-12-28): arquivo dele,
  // mesmo padrão de timers/silêncios da respiração.
  const footTimersRef = useRef<Record<string, number>>({});
  const menuFocusRef = useRef<number>(0);
  const menuMutedRef = useRef<boolean>(false); // sempre ligado ao abrir/recarregar
  // Músicas escolhidas em OPÇÕES → MÚSICA (guardadas no navegador)
  const phaseMusicRef = useRef<'original' | 'pixel'>(
    localStorage.getItem('pursuit_phase_music') === 'pixel' ? 'pixel' : 'original',
  );
  const menuMusicRef = useRef<'intro' | 'original'>(
    localStorage.getItem('pursuit_menu_music') === 'original' ? 'original' : 'intro',
  );
  const pendingPhaseMusicRef = useRef<'original' | 'pixel'>('original');
  const pendingMenuMusicRef = useRef<'intro' | 'original'>('intro');
  const menuMusicType = () => (menuMusicRef.current === 'intro' ? 'intro' as const : 'chiptune' as const);
  const phaseMusicType = () => (phaseMusicRef.current === 'pixel' ? 'pixel' as const : 'mp3' as const);
  const previewMusic = (t: 'chiptune' | 'mp3' | 'pixel' | 'intro') => {
    if (menuMutedRef.current) return;
    stopBeat();
    setMusicType(t);
    startBeat();
  };
  const cyclePhaseMusic = () => {
    pendingPhaseMusicRef.current = pendingPhaseMusicRef.current === 'pixel' ? 'original' : 'pixel';
    if (previewPlayingRef.current === 'phase') {
      previewMusic(pendingPhaseMusicRef.current === 'pixel' ? 'pixel' : 'mp3');
    }
  };
  const cycleMenuMusic = () => {
    pendingMenuMusicRef.current = pendingMenuMusicRef.current === 'intro' ? 'original' : 'intro';
    if (previewPlayingRef.current === 'menu') {
      previewMusic(pendingMenuMusicRef.current === 'intro' ? 'intro' : 'chiptune');
    }
  };
  const confirmMusic = () => {
    phaseMusicRef.current = pendingPhaseMusicRef.current;
    menuMusicRef.current = pendingMenuMusicRef.current;
    try {
      localStorage.setItem('pursuit_phase_music', phaseMusicRef.current);
      localStorage.setItem('pursuit_menu_music', menuMusicRef.current);
    } catch { /* ignore */ }
    previewPlayingRef.current = null;
    optionsViewRef.current = 'main';
    previewMusic(menuMusicType());
  };
  const optionsFocusRef = useRef(0);
  // Vozes dos personagens (Cris, 2026-12-25): padrão ligado e
  // persistente; desligado mantém só os balões escritos.
  const characterVoicesRef = useRef<boolean>((() => {
    try { return localStorage.getItem('pursuit_character_voices') !== '0'; }
    catch { return true; }
  })());
  const denteVoiceRefs = useRef<Array<HTMLAudioElement | null>>([null, null, null]);
  const denteVoicePausedByGameRef = useRef(false);
  const denteVoiceActiveRef = useRef<0 | 1 | 2 | null>(null);
  const heroVoiceRef = useRef<HTMLAudioElement | null>(null);
  const enemyVoiceRefs = useRef<Array<HTMLAudioElement | null>>([null, null, null]);
  const fase2VoiceRef = useRef<HTMLAudioElement | null>(null);
  const fase2VoicePausedRef = useRef(false);
  const fase3VoicesPausedRef = useRef(false);
  const fase3VoiceStopSeqRef = useRef(0);
  const fase3VoicePreloadedRef = useRef(false);
  const preloadFase3Voices = () => {
    if (!characterVoicesRef.current || fase3VoicePreloadedRef.current) return;
    fase3VoicePreloadedRef.current = true;
    for (const src of FASE3_VOICE_SRCS) {
      const a = new Audio(src);
      a.preload = 'auto';
      a.load();
    }
  };
  const stopAudio = (a: HTMLAudioElement | null) => {
    if (!a) return;
    a.pause();
    try { a.currentTime = 0; } catch { /* ainda carregando */ }
  };
  const stopHeroEnemyVoices = () => {
    fase3VoicesPausedRef.current = false;
    stopAudio(heroVoiceRef.current); heroVoiceRef.current = null;
    enemyVoiceRefs.current = enemyVoiceRefs.current.map((a) => { stopAudio(a); return null; });
    fase2VoicePausedRef.current = false;
    stopAudio(fase2VoiceRef.current); fase2VoiceRef.current = null;
  };
  // Vozes das cenas da Fase 2 (Cris, 2026-12-28): clipes fechados,
  // playbackRate=1, mesma opção VOZES DOS PERSONAGENS da Fase 3.
  // Balões da Jay na Fase 2 com a mesma voz nova da Fase 3 (Bia,
  // Cris 2026-12-28): texto aprovado -> clipe fechado.
  const FASE2_JAY_VOICE_SRCS: Record<string, string> = {
    "Cinéria. Setor 8. Fica atrás de mim.": "/sounds/voices/fase2/jay/jay-f2-cineria-setor-8-elevenlabs-v1.mp3",
    "Abaixa na frente dos pneus e das lixeiras quando a luz passar. Atravessar a luz, nem pensar.": "/sounds/voices/fase2/jay/jay-f2-abaixa-pneus-lixeiras-elevenlabs-v1.mp3",
    "Mais câmeras varrendo. De cobertura em cobertura — e os sensores piscam.": "/sounds/voices/fase2/jay/jay-f2-mais-cameras-elevenlabs-v1.mp3",
    "Essa câmera tá de costas. Aqui a gente passa por trás dos objetos.": "/sounds/voices/fase2/jay/jay-f2-camera-de-costas-elevenlabs-v1.mp3",
    "Guardas com lanterna. Atrás dos pneus quando o feixe passar.": "/sounds/voices/fase2/jay/jay-f2-guardas-lanterna-elevenlabs-v1.mp3",
    "Pela grade. O telhado é o caminho.": "/sounds/voices/fase2/jay/jay-f2-pela-grade-elevenlabs-v1.mp3",
    "Cinco minutos, cinco pacotes. Cruz dourada eu pego, vermelhos são seus.": "/sounds/voices/fase2/jay/jay-f2-cinco-minutos-elevenlabs-v1.mp3",
    "Não para. Não olha pra trás.": "/sounds/voices/fase2/jay/jay-f2-nao-para-elevenlabs-v1.mp3",
    "Por aqui. O túnel leva pra fora.": "/sounds/voices/fase2/jay/jay-f2-tunel-elevenlabs-v1.mp3",
    "Eu só tô cansada... de só sobreviver.": "/sounds/voices/fase2/jay/jay-f2-cansada-elevenlabs-v1.mp3",
    "Mochila cheia. Sai pelos fundos — agora.": "/sounds/voices/fase2/jay/jay-f2-mochila-cheia-elevenlabs-v1.mp3",
    "Acabou o tempo. Eles vão apertar a patrulha.": "/sounds/voices/fase2/jay/jay-f2-acabou-tempo-elevenlabs-v1.mp3",
    "Abaixa. Não faz barulho.": "/sounds/voices/fase2/jay/jay-f2-abaixa-sem-barulho-elevenlabs-v1.mp3",
    "Ainda faltam 5 pacotes. Não saio sem todos.": "/sounds/voices/fase2/jay/jay-f2-faltam-5-elevenlabs-v1.mp3",
    "Ainda faltam 4 pacotes.": "/sounds/voices/fase2/jay/jay-f2-faltam-4-elevenlabs-v2.mp3",
    "Ainda faltam 3 pacotes.": "/sounds/voices/fase2/jay/jay-f2-faltam-3-elevenlabs-v2.mp3",
    "Ainda faltam 2 pacotes.": "/sounds/voices/fase2/jay/jay-f2-faltam-2-elevenlabs-v2.mp3",
    "Ainda falta 1 pacote.": "/sounds/voices/fase2/jay/jay-f2-faltam-1-elevenlabs-v2.mp3",
    "Se continuar olhando, vai ser o próximo.": "/sounds/voices/fase2/jay/jay-f2-se-continuar-olhando-elevenlabs-v1.mp3",
    "Ele chamou reforço. O drone vem logo atrás — CORRE!": "/sounds/voices/fase2/jay/jay-f2-ele-chamou-reforco-elevenlabs-v1.mp3",
    "Ele já tava morto do momento que ele viu a gente. Ele só não sabia disso ainda.": "/sounds/voices/fase2/jay/jay-f2-ele-ja-tava-morto-elevenlabs-v1.mp3",
    "Sem olho, sem caça. Anda.": "/sounds/voices/fase2/jay/jay-f2-sem-olho-elevenlabs-v1.mp3",
  };
  // Primeira fala do Prata (voz Theo, variante A aprovada, Cris 2026-12-28).
  const FASE2_PRATA_VOICE_SRCS: Record<string, string> = {
    "Você... matou o guarda. Direto assim.": "/sounds/voices/fase2/prata-voce-matou-o-guarda-elevenlabs-v1.mp3",
  };
  const FASE2_VOICE_SRCS = [
    '/sounds/voices/fase2/jaleco-nao-por-favor-v3.mp3',
    '/sounds/voices/fase2/guarda-nao-se-mexa-v2.mp3',
    '/sounds/voices/fase2/guarda-preciso-reforcos-v1.mp3',
    ...Object.values(FASE2_JAY_VOICE_SRCS),
    ...Object.values(FASE2_PRATA_VOICE_SRCS),
  ];
  const preloadFase2Voices = () => {
    if (!characterVoicesRef.current) return;
    for (const src of FASE2_VOICE_SRCS) { const a = new Audio(src); a.preload = 'auto'; a.load(); }
  };
  const playFase2Voice = (src: string) => {
    if (!characterVoicesRef.current) return;
    stopAudio(fase2VoiceRef.current);
    const a = new Audio(src);
    a.preload = 'auto'; a.volume = 0.95; a.playbackRate = 1;
    fase2VoiceRef.current = a;
    fase2VoicePausedRef.current = false;
    a.onended = () => { if (fase2VoiceRef.current === a) fase2VoiceRef.current = null; };
    void a.play().catch(() => { /* balão continua legível sem áudio */ });
  };
  const playFase3VoiceCue = (cue: Fase3VoiceCue) => {
    if (!characterVoicesRef.current) return;
    const a = new Audio(cue.src);
    a.preload = 'auto';
    a.volume = cue.volume;
    a.playbackRate = cue.channel === 'hero' ? 1 : cue.rate; // herói: arquivo fechado, sem pitch variável
    if (cue.channel === 'hero') {
      stopAudio(heroVoiceRef.current);
      heroVoiceRef.current = a;
      a.onended = () => { if (heroVoiceRef.current === a) heroVoiceRef.current = null; };
    } else {
      const slot = enemyVoiceRefs.current.findIndex((x) => !x || x.paused || x.ended);
      if (slot < 0) return; // máximo 2 capangas falando
      enemyVoiceRefs.current[slot] = a;
      a.onended = () => {
        if (enemyVoiceRefs.current[slot] === a) enemyVoiceRefs.current[slot] = null;
      };
    }
    void a.play().catch(() => { /* balão continua legível sem áudio */ });
  };
  const consumeFase3VoiceCues = () => {
    const f3 = fase3Ref.current;
    if (!f3) return;
    if (f3.voiceStopSeq !== fase3VoiceStopSeqRef.current) {
      fase3VoiceStopSeqRef.current = f3.voiceStopSeq;
      stopHeroEnemyVoices();
    }
    const cues = f3.pendingVoiceCues.splice(0);
    for (const cue of cues) playFase3VoiceCue(cue);
  };
  const getDenteVoice = (idx: 0 | 1 | 2) => {
    let a = denteVoiceRefs.current[idx];
    if (!a) {
      a = new Audio(idx === 0
        ? '/sounds/voices/fase3/dente/dente-01-sabia-pose-elevenlabs-v1.mp3'
        : idx === 1
          ? '/sounds/voices/fase3/dente/dente-02-cheiro-duvida-elevenlabs-v1.mp3'
          : '/sounds/voices/fase3/dente/dente-00-surpreso-elevenlabs-v1.mp3');
      a.preload = 'auto';
      a.volume = 0.95;
      denteVoiceRefs.current[idx] = a;
    }
    return a;
  };
  const stopDenteVoices = () => {
    stopHeroEnemyVoices();
    denteVoicePausedByGameRef.current = false;
    denteVoiceActiveRef.current = null;
    for (const a of denteVoiceRefs.current) {
      if (!a) continue;
      a.pause();
      try { a.currentTime = 0; } catch { /* ainda carregando */ }
    }
  };
  const playDenteVoice = (idx: 0 | 1 | 2) => {
    if (!characterVoicesRef.current) return;
    // um clipe por balão, sem sobrepor a fala anterior
    for (const [i, other] of denteVoiceRefs.current.entries()) {
      if (other && i !== idx) { other.pause(); try { other.currentTime = 0; } catch { /* noop */ } }
    }
    const a = getDenteVoice(idx);
    denteVoiceActiveRef.current = idx;
    a.onended = () => {
      if (denteVoiceActiveRef.current === idx) denteVoiceActiveRef.current = null;
    };
    denteVoicePausedByGameRef.current = false;
    try { a.currentTime = 0; } catch { /* ainda carregando */ }
    void a.play().catch(() => { /* balão continua legível sem áudio */ });
  };
  const pauseDenteVoices = () => {
    const actives = [heroVoiceRef.current, fase2VoiceRef.current, ...enemyVoiceRefs.current]
      .filter((a): a is HTMLAudioElement => !!a && !a.paused && !a.ended);
    if (actives.length) {
      fase3VoicesPausedRef.current = true;
      for (const a of actives) a.pause();
    }
    const idx = denteVoiceActiveRef.current;
    const a = idx === null ? null : denteVoiceRefs.current[idx];
    if (!a || a.paused || a.ended) return;
    denteVoicePausedByGameRef.current = true;
    a.pause();
  };
  const resumeDenteVoices = () => {
    if (fase3VoicesPausedRef.current) {
      fase3VoicesPausedRef.current = false;
      for (const a of [heroVoiceRef.current, fase2VoiceRef.current, ...enemyVoiceRefs.current]) {
        if (a && a.paused && !a.ended) void a.play().catch(() => { /* noop */ });
      }
    }
    if (!denteVoicePausedByGameRef.current) return;
    denteVoicePausedByGameRef.current = false;
    const idx = denteVoiceActiveRef.current;
    const a = idx === null ? null : denteVoiceRefs.current[idx];
    if (a && a.paused && !a.ended) void a.play().catch(() => { /* noop */ });
  };
  const toggleCharacterVoices = () => {
    characterVoicesRef.current = !characterVoicesRef.current;
    try {
      localStorage.setItem('pursuit_character_voices', characterVoicesRef.current ? '1' : '0');
    } catch { /* ignore */ }
    if (!characterVoicesRef.current) stopDenteVoices(); else { preloadFase3Voices(); preloadFase2Voices(); }
  };
  const previewPlayingRef = useRef<'phase' | 'menu' | null>(null);
  const musicFocusRowRef = useRef<'phase' | 'menu' | 'ok' | 'back'>('phase');
  const victoryFocusRef = useRef(0);
  const togglePreview = (row: 'phase' | 'menu') => {
    if (previewPlayingRef.current === row) {
      previewPlayingRef.current = null;
      stopBeat();
      return;
    }
    previewPlayingRef.current = row;
    previewMusic(row === 'phase'
      ? (pendingPhaseMusicRef.current === 'pixel' ? 'pixel' : 'mp3')
      : (pendingMenuMusicRef.current === 'intro' ? 'intro' : 'chiptune'));
  };
  const discardMusic = () => {
    previewPlayingRef.current = null;
    optionsViewRef.current = 'main';
    previewMusic(menuMusicType());
  };
  const editorRealStoryModeRef = useRef(false);
  const editorRealStoryJustPressed = useRef(false);
  const editorCamXRef = useRef(0);
  const editorCamYRef = useRef(0);
  const editorLastSpawnXRef = useRef(0);
  const editorLastSpawnYRef = useRef(GROUND_Y - PLAYER_H);
  const editorMouseWorldRef = useRef({ x: 0, y: 0 });
  const editorMouseCanvasRef = useRef({ x: 0, y: 0 });
  const spriteUploadInputRef = useRef<HTMLInputElement>(null);
  const galleryServerNamesRef = useRef<Set<string>>(new Set());
  const galleryObjectTypesRef = useRef<Set<string>>(new Set());
  const galleryObjectsRef = useRef<Array<{ label: string; template: Platform }>>([]);
  const editorHoveredIdxRef = useRef(-1);
  const editorCopiedMsgRef = useRef<{ text: string; until: number } | null>(null);
  const saveSprites = (platforms: Platform[]) => {
    const warn = saveCustomSpritePlatforms(platforms);
    if (warn) editorCopiedMsgRef.current = { text: warn, until: Date.now() + 6000 };
  };
  const spatialGridRef = useRef<SpatialGrid | null>(null);
  const spatialGridSourceRef = useRef<Platform[] | null>(null);
  const platformIndexMapRef = useRef<Map<Platform, number> | null>(null);
  const droneSolidPlatsRef = useRef<Platform[]>([]);
  // Stable level data for the current editor configuration. Runtime physics
  // receives clones, so falling boxes and other moving objects do not mutate it.
  const runtimeLevelSnapshotRef = useRef<Platform[] | null>(null);
  const playerHealthBeforeDeathRef = useRef<number>(PLAYER_MAX_HEALTH);
  const editorSelectedIdxRef = useRef(-1);
  const editorSelectedIndicesRef = useRef<Set<number>>(new Set());
  const editorMarqueeRef = useRef<{ startWX: number; startWY: number; endWX: number; endWY: number } | null>(null);
  const editorUndoStackRef = useRef<Platform[][]>([]);
  const editorRedoStackRef = useRef<Platform[][]>([]);
  const editorPendingHistoryRef = useRef<Platform[] | null>(null);
  const editorTestSnapshotRef = useRef<Platform[] | null>(null);
  const editorBaselineKeysRef = useRef<Set<string>>(new Set());
  const originalLevelPlatformsRef = useRef<Platform[]>([]);
  const platBaseKey = (p: { type: string; x: number; y: number; w: number; h: number; rotation?: number }) =>
    `${p.type}:${p.x}:${p.y}:${p.w}:${p.h}:${Math.round(p.rotation ?? 0)}`;
  const editorDirtyRef = useRef(false);
  const editorSaveStatusRef = useRef<'saved' | 'pending' | 'saving' | 'error'>('saved');
  const editorSaveStatusUntilRef = useRef(0);
  const editorSaveStatusMessageRef = useRef('');
  const editorAutoSaveTimerRef = useRef<number | null>(null);
  const editorSavedSignatureRef = useRef<string>('');
  const editorLastDirtyCheckRef = useRef(0);
  const levelPatchLoadedRef = useRef(false);
  const editorCollisionModeRef = useRef(false);
  const editorCollisionBoxIdxRef = useRef(0);
  type EditorDrag = {
    mode: 'move' | 'resize-right' | 'resize-left' | 'resize-top' | 'resize-bottom' | 'resize-corner' | 'slope-left' | 'slope-right' | 'rotate';
    editingCollision: boolean;
    editingCrop: boolean;
    startWX: number; startWY: number;
    origX: number; origY: number; origW: number; origH: number;
    origCropLeft: number;
    origCropTop: number;
    origCropRight: number;
    origCropBottom: number;
    origCollisionOffsetX: number;
    origCollisionOffsetY: number;
    origCollisionW: number;
    origCollisionH: number;
    origCollisionBoxes: { x: number; y: number; w: number; h: number; slopeTop?: { left: number; right: number } }[];
    hadCustomCollision: boolean;
    origText: string;
    hasMoved: boolean;
    origGroupPositions: { idx: number; origX: number; origY: number }[];
    origSlopeLeft: number;
    origSlopeRight: number;
    origRotation: number;
    startAngle: number;
    rotationCenterX: number;
    rotationCenterY: number;
  };
  const editorDragRef = useRef<EditorDrag | null>(null);
  const sfxCategoryVolumesRef = useRef<Record<string, number>>(
    (() => {
      try {
        return {
          box:      (v => Number.isFinite(v) ? v : 1)(parseFloat(localStorage.getItem('pursuit_sfx_vol_box')      ?? '')),
          tire:     (v => Number.isFinite(v) ? v : 1)(parseFloat(localStorage.getItem('pursuit_sfx_vol_tire')     ?? '')),
          npc:      (v => Number.isFinite(v) ? v : 1)(parseFloat(localStorage.getItem('pursuit_sfx_vol_npc')      ?? '')),
          dog:      (v => Number.isFinite(v) ? v : 1)(parseFloat(localStorage.getItem('pursuit_sfx_vol_dog')      ?? '')),
          obstacle: (v => Number.isFinite(v) ? v : 0.5)(parseFloat(localStorage.getItem('pursuit_sfx_vol_obstacle') ?? '')),
          car:      (v => Number.isFinite(v) ? v : 1)(parseFloat(localStorage.getItem('pursuit_sfx_vol_car')      ?? '')),
        };
      } catch { return { box: 1, tire: 1, npc: 1, dog: 1, obstacle: 0.5, car: 1 }; }
    })()
  );
  const sfxCategoryVolumeDragRef = useRef<{ category: string; trackX: number; trackW: number } | null>(null);
  const npcVolumeDragRef = useRef<{ bystander: import('./types').Bystander; index: number; trackX: number; trackW: number; trackY: number } | null>(null);
  const horacioVolumeRef = useRef<number>(
    (() => {
      try {
        const raw = localStorage.getItem('pursuit_npc_volumes');
        if (!raw) return 1;
        const parsed = JSON.parse(raw) as Record<string, number>;
        return typeof parsed['-1'] === 'number' ? parsed['-1'] : 1;
      } catch { return 1; }
    })()
  );
  const horacioVolumeDragRef = useRef<{ trackX: number; trackW: number; trackY: number } | null>(null);
  // Volumes individuais por NPC (bystander), indexados pela posição fixa no
  // array inicial. Cache local em localStorage + fonte da verdade no servidor
  // (game-settings.json), aplicado sobre os bystanders sempre que são criados.
  const npcVolumesRef = useRef<Record<number, number>>(
    (() => {
      try {
        const raw = localStorage.getItem('pursuit_npc_volumes');
        return raw ? JSON.parse(raw) as Record<number, number> : {};
      } catch { return {}; }
    })()
  );
  const applyNpcVolumes = (list: import('./types').Bystander[]) => {
    for (const [idxStr, vol] of Object.entries(npcVolumesRef.current)) {
      const idx = Number(idxStr);
      if (list[idx] && typeof vol === 'number' && !isNaN(vol)) list[idx].sfxVolume = vol;
    }
    return list;
  };
  type AttachedSpriteDisplay = { dw: number | null; dh: number | null; flip: boolean; ox?: number; oy?: number };
  // Padrões permanentes no código-fonte — vão para o Git junto com o pull.
  const DEFAULT_ATTACHED_SPRITE_DISPLAYS: Record<PlayerPoseKey, AttachedSpriteDisplay> = {
    ladder: { dw: 113, dh: 138, flip: false, ox: 0, oy: 0 },
    kongVaultStart: { dw: 127, dh: 73, flip: true, ox: 38, oy: -94 },
    kongVaultAir: { dw: null, dh: null, flip: false, ox: 0, oy: 0 },
    idle: { dw: null, dh: null, flip: false, ox: 0, oy: 0 },
    run: { dw: null, dh: null, flip: false, ox: 0, oy: 0 },
    jump: { dw: null, dh: null, flip: false, ox: 0, oy: 0 },
    roll: { dw: null, dh: null, flip: false, ox: 0, oy: 0 },
    crouch: { dw: null, dh: null, flip: false, ox: 0, oy: 0 },
    divejump: { dw: null, dh: null, flip: false, ox: 0, oy: 0 },
    wallrun: { dw: null, dh: null, flip: false, ox: 0, oy: 0 },
    wallflip: { dw: null, dh: null, flip: false, ox: 0, oy: 0 },
    wallclimb: { dw: null, dh: null, flip: false, ox: 0, oy: 0 },
    sideflip: { dw: null, dh: null, flip: false, ox: 0, oy: 0 },
  };
  // Não lê mais do localStorage — valores das poses são definidos pelo código
  // (DEFAULT_ATTACHED_SPRITE_DISPLAYS) e sobrescritos pelo level-patch.json ao carregar.
  // O localStorage causava valores antigos persistirem mesmo após atualizar o código.
  const loadAttachedSpriteDisplay = (key: PlayerPoseKey): AttachedSpriteDisplay => {
    return { ...DEFAULT_ATTACHED_SPRITE_DISPLAYS[key] };
  };
  // Chave de armazenamento no localStorage de cada pose editável do Horácio.
  // Mantém as chaves antigas (escada / kong vault) para compatibilidade com ajustes já salvos.
  const POSE_STORAGE_KEYS: Record<PlayerPoseKey, string> = {
    ladder: 'playerLadderDisplay',
    kongVaultStart: 'kongVaultStartDisplay',
    kongVaultAir: 'kongVaultAirDisplay',
    idle: 'poseDisplay_idle',
    run: 'poseDisplay_run',
    jump: 'poseDisplay_jump',
    roll: 'poseDisplay_roll',
    crouch: 'poseDisplay_crouch',
    divejump: 'poseDisplay_divejump',
    wallrun: 'poseDisplay_wallrun',
    wallflip: 'poseDisplay_wallflip',
    wallclimb: 'poseDisplay_wallclimb',
    sideflip: 'poseDisplay_sideflip',
  };
  // Salva todos os overrides de pose no level-patch.json (persistência definitiva, não localStorage)
  const savePoseOverridesToPatch = () => {
    const clean: Record<string, AttachedSpriteDisplay> = {};
    for (const [k, val] of Object.entries(poseDisplayOverridesRef.current)) {
      if (val.dw !== null || val.dh !== null || val.flip || (val.ox ?? 0) !== 0 || (val.oy ?? 0) !== 0) {
        clean[k] = val;
      }
    }
    const password = getEditorPassword(false);
    if (!password) return; // sem senha salva não há como salvar no servidor
    fetch(EDITOR_SAVE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ poseOverrides: clean, password }),
    }).then(r => {
      if (r.status === 401) clearEditorPassword();
    }).catch(() => { /* silencia erros de rede */ });
  };
  const poseDisplayOverridesRef = useRef<Record<PlayerPoseKey, AttachedSpriteDisplay>>(
    (Object.keys(POSE_STORAGE_KEYS) as PlayerPoseKey[]).reduce((acc, key) => {
      acc[key] = loadAttachedSpriteDisplay(key);
      return acc;
    }, {} as Record<PlayerPoseKey, AttachedSpriteDisplay>)
  );
  const editorAttachedSpriteSelectedRef = useRef<PlayerPoseKey | null>(null);
  const editorHoracioBodySelectedRef = useRef(false);
  const editorBystanderSelectedIdxRef = useRef(-1);
  type PlayerSpriteDrag = {
    mode: 'resize-right' | 'resize-left' | 'resize-top' | 'resize-bottom' | 'resize-corner' | 'move';
    startWX: number; startWY: number; origDW: number; origDH: number;
    origOX: number; origOY: number;
    target?: PlayerPoseKey;
    // para resize-corner: sinais que determinam a direção de escala uniforme por canto
    cornerSignX?: number; cornerSignY?: number;
  };
  const editorPlayerSpriteDragRef = useRef<PlayerSpriteDrag | null>(null);
  const lastPlayerGeomRef = useRef<PlayerRenderGeom | null>(null);
  const editorSnapAxesRef = useRef<{ worldX: number | null; worldY: number | null }>({ worldX: null, worldY: null });
  const editorSnapStateRef = useRef<{ x: boolean; y: boolean }>({ x: false, y: false });
  const EDITOR_PAN_SPEED = 30;
  const EDITOR_CHECKPOINTS_DEFAULT = [
    { label: 'CP1', x: 6500 },
    { label: 'CP2', x: 12100 },
    { label: 'CP3', x: 16400 },
    { label: 'CP4', x: 21788 },
  ];
  // Lista unificada: carrega do JSON ao iniciar; usa defaults se não houver nada salvo
  const editorCustomCheckpointsRef = useRef<{ label: string; x: number }[]>(
    EDITOR_CHECKPOINTS_DEFAULT.map(cp => ({ ...cp }))
  );
  const getEditorCheckpoints = () => editorCustomCheckpointsRef.current;
  const editorCheckpointIdxRef = useRef(-1);
  const editorCheckpointDeleteConfirmRef = useRef<{ idx: number; until: number } | null>(null);
  const lastTime = useRef<number>(0);
  const animRef = useRef<number>(0);
  const buildingsRef = useRef(generateBuildings());
  const deletedPlatformKeysRef = useRef<Set<string>>(new Set());
  const platformsRef = useRef(generateLevel());
  const showControls = useRef(true);
  const spriteImgRef = useRef<HTMLImageElement | null>(null);
  const runSheetImgRef = useRef<HTMLImageElement | null>(null);
  const idleImgRef = useRef<HTMLImageElement | null>(null);
  const jayRunSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayIdleImgRef = useRef<HTMLImageElement | null>(null);
  const jayCrouchImgRef = useRef<HTMLImageElement | null>(null);
  const jayJumpSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayRollSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayClimbSheetImgRef = useRef<HTMLImageElement | null>(null);
  const coverPneusImgRef = useRef<HTMLImageElement | null>(null);
  const coverLixeiraImgRef = useRef<HTMLImageElement | null>(null);
  const coverCacambaImgRef = useRef<HTMLImageElement | null>(null);
  const coverMuretaImgRef = useRef<HTMLImageElement | null>(null);
  const coverMuretaLargaImgRef = useRef<HTMLImageElement | null>(null);
  const coverBlocoImgRef = useRef<HTMLImageElement | null>(null);
  const coverCaixaImgRef = useRef<HTMLImageElement | null>(null);
  const guardWalkSheetImgRef = useRef<HTMLImageElement | null>(null);
  const manCoatSheetImgRef = useRef<HTMLImageElement | null>(null);
  const guardDownSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayActionSheetImgRef = useRef<HTMLImageElement | null>(null);
  const guardKillSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayShootSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayRunShootSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayAimUpImgRef = useRef<HTMLImageElement | null>(null);
  const jayAimDiagImgRef = useRef<HTMLImageElement | null>(null);
  const jayCrouchShootImgRef = useRef<HTMLImageElement | null>(null);
  const jayJumpShootImgRef = useRef<HTMLImageElement | null>(null);
  const jayJumpUpImgRef = useRef<HTMLImageElement | null>(null);
  const jayJumpDownImgRef = useRef<HTMLImageElement | null>(null);
  const palitoIdleImgRef = useRef<HTMLImageElement | null>(null);
  const palitoRunSheetImgRef = useRef<HTMLImageElement | null>(null);
  const palitoCrouchImgRef = useRef<HTMLImageElement | null>(null);
  const palitoAimImgRef = useRef<HTMLImageElement | null>(null);
  const palitoProneImgRef = useRef<HTMLImageElement | null>(null);
  const palitoCrawlSheetImgRef = useRef<HTMLImageElement | null>(null);
  const palitoDownImgRef = useRef<HTMLImageElement | null>(null);
  const capanga1IdleImgRef = useRef<HTMLImageElement | null>(null);
  const capangamIdleImgRef = useRef<HTMLImageElement | null>(null);
  const capangapIdleImgRef = useRef<HTMLImageElement | null>(null);
  const capanga1RunSheetImgRef = useRef<HTMLImageElement | null>(null);
  const capangamRunSheetImgRef = useRef<HTMLImageElement | null>(null);
  const capangapRunSheetImgRef = useRef<HTMLImageElement | null>(null);
  const capanga1CrouchImgRef = useRef<HTMLImageElement | null>(null);
  const capangamCrouchImgRef = useRef<HTMLImageElement | null>(null);
  const capangapCrouchImgRef = useRef<HTMLImageElement | null>(null);
  const capanga1AimImgRef = useRef<HTMLImageElement | null>(null);
  const capangamAimImgRef = useRef<HTMLImageElement | null>(null);
  const capangapAimImgRef = useRef<HTMLImageElement | null>(null);
  const capanga1DownImgRef = useRef<HTMLImageElement | null>(null);
  const capanga1JumpSheetImgRef = useRef<HTMLImageElement | null>(null);
  const capanga1ThrowSheetImgRef = useRef<HTMLImageElement | null>(null);
  const capanga1KnifeSheetImgRef = useRef<HTMLImageElement | null>(null);
  const capanga1AimDownImgRef = useRef<HTMLImageElement | null>(null);
  const capanga1JumpDownSheetImgRef = useRef<HTMLImageElement | null>(null);
  const capangapJumpSheetImgRef = useRef<HTMLImageElement | null>(null);
  const capangapThrowSheetImgRef = useRef<HTMLImageElement | null>(null);
  const capangapKnifeSheetImgRef = useRef<HTMLImageElement | null>(null);
  const capangapAimDownImgRef = useRef<HTMLImageElement | null>(null);
  const capangapJumpDownSheetImgRef = useRef<HTMLImageElement | null>(null);
  const capangamJumpSheetImgRef = useRef<HTMLImageElement | null>(null);
  const capangamThrowSheetImgRef = useRef<HTMLImageElement | null>(null);
  const capangamKnifeSheetImgRef = useRef<HTMLImageElement | null>(null);
  const capangamAimDownImgRef = useRef<HTMLImageElement | null>(null);
  const capangamJumpDownSheetImgRef = useRef<HTMLImageElement | null>(null);
  const torreEstruturaImgRef = useRef<HTMLImageElement | null>(null);
  const torreCaixaImgRef = useRef<HTMLImageElement | null>(null);
  const carroAbandonadoFase1ImgRef = useRef<HTMLImageElement | null>(null);
  const capangamDownImgRef = useRef<HTMLImageElement | null>(null);
  const capangapDownImgRef = useRef<HTMLImageElement | null>(null);
  const denteIdleImgRef = useRef<HTMLImageElement | null>(null);
  const denteWalkSheetImgRef = useRef<HTMLImageElement | null>(null);
  const denteCrouchImgRef = useRef<HTMLImageElement | null>(null);
  const denteAimImgRef = useRef<HTMLImageElement | null>(null);
  const denteDownImgRef = useRef<HTMLImageElement | null>(null);
  const denteWalkSheetV2ImgRef = useRef<HTMLImageElement | null>(null);
  const pilarEscombroDenteImgRef = useRef<HTMLImageElement | null>(null);
  const prataAimSheetImgRef = useRef<HTMLImageElement | null>(null);
  const prataHitSheetImgRef = useRef<HTMLImageElement | null>(null);
  const denteShootSheetImgRef = useRef<HTMLImageElement | null>(null);
  const denteHitSheetImgRef = useRef<HTMLImageElement | null>(null);
  const denteFallSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayThrowSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayKnifeAimImgRef = useRef<HTMLImageElement | null>(null);
  const jayKnifeRunImgRef = useRef<HTMLImageElement | null>(null);
  const jayKnifeAimUpImgRef = useRef<HTMLImageElement | null>(null);
  const jayKnifeAimDiagImgRef = useRef<HTMLImageElement | null>(null);
  const jayKnifeCrouchImgRef = useRef<HTMLImageElement | null>(null);
  const jayKnifeJumpImgRef = useRef<HTMLImageElement | null>(null);
  const jayKnifeJumpUpImgRef = useRef<HTMLImageElement | null>(null);
  const jayKnifeJumpDownImgRef = useRef<HTMLImageElement | null>(null);
  const jayKnifeClimbImgRef = useRef<HTMLImageElement | null>(null);
  const jayReloadSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayReloadCrouchSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayShotgunSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayShotgunCrouchSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayShotgunRunSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayShotgunAimUpSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayShotgunJumpSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayShotgunRollSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayShotgunClimbSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jaySmgSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jaySmgCrouchSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jaySmgRunSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jaySmgAimUpSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jaySmgAimDiagSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jaySmgJumpSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jaySmgRollSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jaySmgClimbSheetImgRef = useRef<HTMLImageElement | null>(null);
  const palitoReloadSheetImgRef = useRef<HTMLImageElement | null>(null);
  const palitoReloadProneSheetImgRef = useRef<HTMLImageElement | null>(null);
  const sniperInimigoSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jayClimbLadderSheetImgRef = useRef<HTMLImageElement | null>(null);
  const palitoClimbLadderSheetImgRef = useRef<HTMLImageElement | null>(null);
  const palitoCrateClimbSheetImgRef = useRef<HTMLImageElement | null>(null);
  const rollSheetImgRef = useRef<HTMLImageElement | null>(null);
  const jumpSheetImgRef = useRef<HTMLImageElement | null>(null);
  const diveSheetImgRef = useRef<HTMLImageElement | null>(null);
  const wallRunSheetImgRef = useRef<HTMLImageElement | null>(null);
  const mortalSheetImgRef = useRef<HTMLImageElement | null>(null);
  const subidaSheetImgRef = useRef<HTMLImageElement | null>(null);
  const sideFlipSheetImgRef = useRef<HTMLImageElement | null>(null);
  const ladderClimbImgRef = useRef<HTMLImageElement | null>(null);
  const ladderDescendImgRef = useRef<HTMLImageElement | null>(null);
  const kongVaultStartImgRef = useRef<HTMLImageElement | null>(null);
  const kongVaultAirImgRef = useRef<HTMLImageElement | null>(null);
  const fireEscapeFloorImgRef = useRef<HTMLImageElement | null>(null);
  const carroImgRef = useRef<HTMLImageElement | null>(null);
  const standingTireImgRef = useRef<HTMLImageElement | null>(null);
  const rollingTireImgRef = useRef<HTMLImageElement | null>(null);
  const dogSheetImgRef = useRef<HTMLImageElement | null>(null);
  const dogIdleImgRef = useRef<HTMLImageElement | null>(null);
  const bystander1ImgRef = useRef<HTMLImageElement | null>(null);
  const bystander2ImgRef = useRef<HTMLImageElement | null>(null);
  const bystander3ImgRef = useRef<HTMLImageElement | null>(null);
  const bystander4ImgRef = useRef<HTMLImageElement | null>(null);
  const npcHitImgRef = useRef<HTMLImageElement | null>(null);
  const customSpriteImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());

  // Largura lógica responsiva + escala: no resize (e na montagem) a largura
  // lógica é atualizada ANTES de recalcular a escala, para a escala já ler
  // o CANVAS_W novo e o canvas preencher a área da janela.
  const [canvasW, setCanvasWState] = useState(() => { const w = computeLogicalW(); setCanvasW(w); return w; });
  const [scale, setScale] = useState(getScale);
  useEffect(() => {
    const onResize = () => {
      const w = computeLogicalW();
      setCanvasW(w);
      setCanvasWState(w);
      setScale(getScale());
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Pré-carrega o beat no mount — fetch HTTP não precisa de user gesture
  useEffect(() => { getDenteVoice(0); getDenteVoice(1); preloadBeat(); preloadWeaponSounds(); preloadScreams(); preloadBystanderScreams(); preloadFootsteps(); preloadTireHit(); preloadBoxHit(); preloadMetalHit(); preloadCarHit(); preloadGritoBuraco(); preloadBrilho(); }, []);

  // Música do menu já ao abrir/atualizar a página (se não estiver mudo).
  // O navegador pode bloquear o áudio antes de qualquer interação; nesse
  // caso o primeiro clique/tecla em qualquer lugar retoma o contexto e
  // inicia a trilha — sem precisar desativar e ativar o ícone.
  useEffect(() => {
    const tryStartMenuMusic = () => {
      if (menuMutedRef.current) return;
      if (gsRef.current && gsRef.current.gamePhase !== 'menu') return;
      if (showOptionsRef.current && optionsViewRef.current === 'music') return;
      initAudio();
      resumeAudio();
      setMusicType(menuMusicType());
      startBeat();
    };
    tryStartMenuMusic();
    // Alguns navegadores só liberam o áudio após interação; tenta de
    // novo a cada segundo até conseguir, sem precisar alternar o som.
    const retry = setInterval(() => {
      if (resumeAudio()) { clearInterval(retry); return; }
      tryStartMenuMusic();
    }, 1000);
    const onHoverOptions = (e: MouseEvent) => {
      if (!showOptionsRef.current || optionsViewRef.current !== 'main') return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (CANVAS_W / rect.width);
      const my = (e.clientY - rect.top) * (CANVAS_H / rect.height);
      const areas = getOptionsHitAreas();
      const hit = (b: { x: number; y: number; w: number; h: number }) =>
        mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h;
      if (hit(areas.dronesBtn)) optionsFocusRef.current = 0;
      else if (hit(areas.musicBtn)) optionsFocusRef.current = 1;
      else if (hit(areas.voicesBtn)) optionsFocusRef.current = 2;
      else if (hit(areas.backBtn)) optionsFocusRef.current = 3;
    };
    window.addEventListener('mousemove', onHoverOptions);
    window.addEventListener('pointerdown', tryStartMenuMusic);
    window.addEventListener('keydown', tryStartMenuMusic);
    window.addEventListener('touchstart', tryStartMenuMusic);
    return () => {
      clearInterval(retry);
      window.removeEventListener('mousemove', onHoverOptions);
      window.removeEventListener('pointerdown', tryStartMenuMusic);
      window.removeEventListener('keydown', tryStartMenuMusic);
      window.removeEventListener('touchstart', tryStartMenuMusic);
    };
  }, []);

  // Pré-carrega o player-recording.json no mount para o piloto automático do ghost.
  // Armazenado em ghostAutoReplayDataRef (separado de ghostReplayFramesRef) para
  // NÃO interferir no recording manual do usuário (tecla R) nem no G sem recording.
  useEffect(() => {
    fetch('/player-recording.json')
      .then(r => r.ok ? r.json() : null)
      .then((data: { frames: Keys[]; startX?: number; startY?: number } | null) => {
        if (data?.frames?.length) {
          ghostAutoReplayDataRef.current  = data.frames;
          if (data.startX != null) ghostAutoReplayStartXRef.current = data.startX;
          if (data.startY != null) ghostAutoReplayStartYRef.current = data.startY;
        }
      })
      .catch(() => { /* best-effort */ });
  }, []);

  // Carrega configurações persistentes do servidor (volume de música etc.)
  // — game-settings.json acompanha o git, ao contrário do localStorage.
  useEffect(() => {
    loadGameSettingsFromServer().then(({ sfxVolumes, npcVolumes }) => {
      musicVolumeRef.current = getMusicVolume();
      if (sfxVolumes) {
        for (const [cat, val] of Object.entries(sfxVolumes)) {
          if (typeof val === 'number' && !isNaN(val)) {
            sfxCategoryVolumesRef.current[cat] = val;
          }
        }
      }
      if (npcVolumes) {
        const parsed: Record<number, number> = {};
        for (const [idxStr, val] of Object.entries(npcVolumes)) {
          if (typeof val === 'number' && !isNaN(val)) parsed[Number(idxStr)] = val;
        }
        npcVolumesRef.current = parsed;
        if (typeof parsed[-1] === 'number') horacioVolumeRef.current = parsed[-1];
        try { localStorage.setItem('pursuit_npc_volumes', JSON.stringify(parsed)); } catch { /* ignore */ }
        if (gsRef.current) applyNpcVolumes(gsRef.current.bystanders);
      }
    });
  }, []);

  // Inicializa nomes da galeria do servidor ao montar
  useEffect(() => {
    fetch('/__editor/sprites')
      .then(r => r.ok ? r.json() : { sprites: [] })
      .then((data: { sprites: { name: string }[] }) => {
        galleryServerNamesRef.current = new Set(data.sprites.map(s => s.name));
      })
      .catch(() => { /* silencioso */ });

    fetch('/__editor/gallery-types')
      .then(r => r.ok ? r.json() : { types: [] })
      .then((data: { types: string[] }) => {
        galleryObjectTypesRef.current = new Set(data.types ?? []);
      })
      .catch(() => { /* silencioso */ });
  }, []);

  // Galeria de sprites
  const [showGallery, setShowGallery] = useState(false);
  const [gallerySprites, setGallerySprites] = useState<{ name: string; url: string; onServer: boolean }[]>([]);
  const [galleryTypes, setGalleryTypes] = useState<string[]>([]);
  const [galleryObjects, setGalleryObjects] = useState<Array<{ label: string; template: Platform }>>([]);

  // Histórico de versões do level-patch
  type HistorySnapshot = { file: string; size: number; addCount: number; delCount: number };
  const [showHistory, setShowHistory] = useState(false);
  const [historySnapshots, setHistorySnapshots] = useState<HistorySnapshot[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyMsg, setHistoryMsg] = useState<string | null>(null);
  const [clickCoords, setClickCoords] = useState<{ clientX: number; clientY: number; wx: number; wy: number } | null>(null);

  // ── Ranking online (assíncrono) ──────────────────────────────────────────
  // O tempo da corrida vive em gsRef, não em estado React: quando a série
  // é vencida, o loop do jogo captura o tempo final e abre o painel de
  // envio. O painel é um overlay DOM, como a galeria de sprites.
  type RankingRaceConfig = { rounds: 1 | 2 | 3; droneEnabled: boolean; checkpointsEnabled: boolean };
  type RankingPanelState =
    | { mode: 'submit'; timeMs: number; config: RankingRaceConfig }
    | { mode: 'board'; config: RankingRaceConfig };
  const [rankingPanel, setRankingPanel] = useState<RankingPanelState | null>(null);
  // Botão RANKING só na tela inicial: espelha gs.gamePhase === 'menu'
  // (o loop sincroniza quando muda; o ref evita setState a cada frame).
  const [inMenu, setInMenu] = useState(true);
  const [menuMutedUi, setMenuMutedUi] = useState<boolean>(
    () => false, // sempre ligado ao abrir/recarregar
  );
  const inMenuRef = useRef(true);
  const [phaseUi, setPhaseUi] = useState('menu');
  const phaseUiRef = useRef('menu');
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const submenuOpenRef = useRef(false);
  // Tempo vencido ainda não enviado — sobrevive ao fechamento do painel.
  const [rankingPending, setRankingPending] = useState<{ timeMs: number; config: RankingRaceConfig } | null>(null);
  const [rankingNickname, setRankingNickname] = useState<string>(() => {
    try { return localStorage.getItem('pursuit_player_name') ?? ''; } catch { return ''; }
  });
  const [rankingSubmitStatus, setRankingSubmitStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [rankingSubmitError, setRankingSubmitError] = useState<string | null>(null);
  const [rankingSubmittedRank, setRankingSubmittedRank] = useState<number | null>(null);
  // Leitor do Capítulo 1 do livro "O Preço da Ordem".
  const [chapterOpen, setChapterOpen] = useState(false);
  const [langUi, setLangUi] = useState(getLang());
  const chapterScrollRef = useRef<HTMLDivElement | null>(null);
  // Narração do Capítulo 1 (botão ▶ OUVIR no leitor): toca/pausa e retoma
  // de onde parou; a música do menu abaixa enquanto narra (duckMusic).
  const chapterOpenRef = useRef(false);
  const chapterAudioRef = useRef<HTMLAudioElement | null>(null);
  const [chapterAudioPlaying, setChapterAudioPlaying] = useState(false);
  const [chapterAudioTime, setChapterAudioTime] = useState(0);
  // Bastidores (podcast) de cada fase, na seleção do Modo História:
  // um episódio por vez, pausa/retoma de onde parou, música abaixa.
  const bastidoresAudioRef = useRef<(HTMLAudioElement | null)[]>([null, null, null]);
  const bastidoresPlayingRef = useRef(-1);
  const bastidoresUiRef = useRef<{ playing: number; times: number[]; durations: number[] }>({
    playing: -1, times: [0, 0, 0], durations: [481, 466, 408],
  });
  const storyMenuWasOpenRef = useRef(false);
  const stopChapterAudio = () => {
    const a = chapterAudioRef.current;
    if (a && !a.paused) a.pause();
    setChapterAudioPlaying(false);
    duckMusic(bastidoresPlayingRef.current >= 0);
  };
  const toggleChapterAudio = () => {
    let a = chapterAudioRef.current;
    if (!a) {
      a = new Audio('/music/capitulo1_narrado.mp3');
      a.preload = 'auto';
      a.addEventListener('timeupdate', () => setChapterAudioTime(a!.currentTime));
      a.addEventListener('ended', () => { setChapterAudioPlaying(false); setChapterAudioTime(0); duckMusic(false); });
      chapterAudioRef.current = a;
    }
    if (a.paused) {
      if (a.ended) a.currentTime = 0;
      pauseBastidores();
      void a.play()
        .then(() => { setChapterAudioPlaying(true); duckMusic(true); })
        .catch(() => setChapterAudioPlaying(false));
    } else {
      a.pause();
      setChapterAudioPlaying(false);
      duckMusic(false);
    }
  };
  // Fechar o leitor pausa a narração (ao reabrir, retoma de onde parou).
  useEffect(() => {
    chapterOpenRef.current = chapterOpen;
    if (!chapterOpen) stopChapterAudio();
  }, [chapterOpen]);
  const pauseBastidores = () => {
    const i = bastidoresPlayingRef.current;
    if (i >= 0) {
      bastidoresAudioRef.current[i]?.pause();
      bastidoresPlayingRef.current = -1;
      bastidoresUiRef.current.playing = -1;
    }
    if (!chapterAudioRef.current || chapterAudioRef.current.paused) duckMusic(false);
  };
  const toggleBastidores = (index: number) => {
    if (bastidoresPlayingRef.current === index) { pauseBastidores(); return; }
    pauseBastidores();
    stopChapterAudio();
    let a = bastidoresAudioRef.current[index];
    if (!a) {
      const files = ['/music/bastidores_fase1.mp3', '/music/bastidores_fase2.mp3', '/music/bastidores_fase3.mp3'];
      a = new Audio(files[index]);
      a.preload = 'auto';
      a.addEventListener('timeupdate', () => { bastidoresUiRef.current.times[index] = a!.currentTime; });
      a.addEventListener('loadedmetadata', () => { bastidoresUiRef.current.durations[index] = a!.duration; });
      a.addEventListener('ended', () => {
        if (bastidoresPlayingRef.current === index) bastidoresPlayingRef.current = -1;
        bastidoresUiRef.current.playing = -1;
        bastidoresUiRef.current.times[index] = 0;
        if (!chapterAudioRef.current || chapterAudioRef.current.paused) duckMusic(false);
      });
      bastidoresAudioRef.current[index] = a;
    }
    if (a.ended) a.currentTime = 0;
    void a.play()
      .then(() => {
        bastidoresPlayingRef.current = index;
        bastidoresUiRef.current.playing = index;
        duckMusic(true);
      })
      .catch(() => {
        if (bastidoresPlayingRef.current === index) bastidoresPlayingRef.current = -1;
        bastidoresUiRef.current.playing = -1;
      });
  };
  // Rolar o capítulo segurando ↑/↓ (ou W/S)
  useEffect(() => {
    if (!chapterOpen) return;
    const held = new Set<string>();
    let raf = 0;
    const tick = () => {
      const el = chapterScrollRef.current;
      if (el) {
        if (held.has('down')) el.scrollTop += 9;
        if (held.has('up')) el.scrollTop -= 9;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const down = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { held.add('down'); e.preventDefault(); }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { held.add('up'); e.preventDefault(); }
      if (e.code === 'Escape') setChapterOpen(false);
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') held.delete('down');
      if (e.code === 'ArrowUp' || e.code === 'KeyW') held.delete('up');
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [chapterOpen]);
  const rankingShownForSeriesRef = useRef(false);
  // Token de largada assinado pelo servidor (relógio dele): pedido no
  // início da corrida/história e enviado junto com o tempo.
  const runTokenRef = useRef<string | null>(null);
  const runTokenRequestedRef = useRef(false);
  const nextSplitRef = useRef(0);
  const splitQueueRef = useRef<number[]>([]);
  const splitSendingRef = useRef(false);
  const SPLIT_POINTS = [5000, 10000, 15000, 20000, 25000, 30000, 34000];
  const rankingPanelOpenRef = useRef(false);

  // O modo principal é o História (com drone, só por tempo). A janela do
  // ranking abre logo de cara nessa lista, e as outras modalidades ficam
  // na aba Corrida, onde dá para escolher voltas, drone e checkpoints.
  const STORY_RANKING_CONFIG: RankingRaceConfig = { rounds: 1, droneEnabled: true, checkpointsEnabled: true };
  const isStoryRankingConfig = (config: RankingRaceConfig): boolean =>
    config.rounds === 1 && config.droneEnabled && config.checkpointsEnabled;
  const [rankingTab, setRankingTab] = useState<'story' | 'race'>('story');

  // A consulta só dispara com o painel aberto (enabled) — sem o servidor
  // no ar, o jogo não faz nenhuma requisição sozinho. Na aba História, a
  // lista é a do modo história; na aba Corrida, a da configuração escolhida.
  const rankingViewConfig: RankingRaceConfig | undefined = rankingPanel
    ? rankingPanel.mode === 'board' && rankingTab === 'story'
      ? STORY_RANKING_CONFIG
      : rankingPanel.config
    : undefined;
  const rankingBoardParams: GetLeaderboardParams | undefined = rankingViewConfig
    ? {
        rounds: rankingViewConfig.rounds,
        droneEnabled: rankingViewConfig.droneEnabled,
        checkpointsEnabled: rankingViewConfig.checkpointsEnabled,
        limit: 10,
      }
    : undefined;
  const leaderboardQuery = useGetLeaderboard(rankingBoardParams, {
    query: {
      enabled: rankingPanel !== null,
      queryKey: getGetLeaderboardQueryKey(rankingBoardParams),
    },
  });
  const createRaceRunMutation = useCreateRaceRun();

  const formatRaceTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const hundredths = Math.floor((ms % 1000) / 10);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
  };

  const describeRaceConfig = (config: RankingRaceConfig): string =>
    `Melhor de ${config.rounds} • Drone: ${config.droneEnabled ? 'sim' : 'não'} • Checkpoints: ${config.checkpointsEnabled ? 'sim' : 'não'}`;

  // Botão do seletor de categoria no painel do ranking: a categoria ativa
  // fica dourada; trocar a categoria recarrega o ranking daquela lista.
  const rankingCategoryBtn = (active: boolean): React.CSSProperties => ({
    background: active ? 'rgba(200,155,75,0.35)' : 'rgba(255,255,255,0.04)',
    border: active ? '1px solid rgba(200,160,75,0.8)' : '1px solid rgba(200,160,75,0.35)',
    borderRadius: 5,
    color: active ? '#e8c87a' : 'rgba(200,176,144,0.85)',
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: active ? 'bold' : 'normal',
    padding: '4px 9px',
    cursor: 'pointer',
  });

  const openRankingBoard = (config: RankingRaceConfig) => {
    rankingPanelOpenRef.current = true;
    setRankingSubmitStatus('idle');
    setRankingSubmitError(null);
    setRankingPanel({ mode: 'board', config });
  };

  const openRankingBoardForCurrentSettings = () => {
    // A janela abre na lista do modo história; a aba Corrida guarda as
    // configurações atuais da corrida para quando o jogador trocar de aba.
    setRankingTab('story');
    openRankingBoard({
      rounds: raceRoundTargetRef.current,
      droneEnabled: raceDroneEnabledRef.current,
      checkpointsEnabled: raceCheckpointsEnabledRef.current,
    });
  };

  const closeRankingPanel = () => {
    rankingPanelOpenRef.current = false;
    setRankingPanel(null);
  };

  // ESC fecha o ranking igual ao X — em qualquer tela (menu, vitória)
  // e mesmo com o campo de apelido focado.
  useEffect(() => {
    if (!rankingPanel) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.code === 'Escape') closeRankingPanel();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [rankingPanel]);

  const submitRankingTime = async () => {
    if (rankingPanel?.mode !== 'submit') return;
    const nickname = rankingNickname.trim();
    if (!nickname) {
      setRankingSubmitError('Digite um apelido para entrar no ranking.');
      return;
    }
    setRankingSubmitStatus('sending');
    setRankingSubmitError(null);
    try {
      const resp = await fetch('/api/race-runs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname,
          timeMs: rankingPanel.timeMs,
          rounds: rankingPanel.config.rounds,
          droneEnabled: rankingPanel.config.droneEnabled,
          checkpointsEnabled: rankingPanel.config.checkpointsEnabled,
          runToken: runTokenRef.current,
        }),
      });
      if (!resp.ok) throw new Error('submit_failed');
      const run = await resp.json() as { rank: number };
      try { localStorage.setItem('pursuit_player_name', nickname); } catch { /* ignore */ }
      setRankingSubmittedRank(run.rank);
      setRankingPending(null);
      setRankingSubmitStatus('idle');
      setRankingPanel({ mode: 'board', config: rankingPanel.config });
      setRankingTab(isStoryRankingConfig(rankingPanel.config) ? 'story' : 'race');
      void leaderboardQuery.refetch();
    } catch {
      setRankingSubmitStatus('error');
      setRankingSubmitError('Não foi possível enviar. Verifique a conexão e tente novamente.');
    }
  };
  // ── Corrida 1v1 ao vivo — lobby / espera / resultado (overlay DOM) ─────
  // Mesmo padrão do painel do ranking: estado React para o overlay, refs
  // para o loop do jogo. onlinePanelOpenRef guarda o loop do menu enquanto
  // o lobby está aberto (as teclas não agem por trás dele).
  type OnlinePanelState =
    | { mode: 'lobby'; roomCode: string; error: string | null }
    | { mode: 'visibility'; error: string | null }
    | { mode: 'rooms'; rooms: PublicRoom[]; loading: boolean; error: string | null }
    | { mode: 'confirm'; room: PublicRoom; error: string | null }
    | { mode: 'waiting'; roomCode: string; opponentNickname: string | null; rematch: boolean; error: string | null; seriesScore?: { me: number; opponent: number }; isPublic?: boolean }
    | { mode: 'result'; roomCode: string; opponentNickname: string | null; winner: 'me' | 'opponent'; myTime: number | null; opponentTime: number | null; myDnf: boolean; opponentDnf: boolean; reason: 'finish' | 'walkover'; seriesScore?: { me: number; opponent: number } };
  const [onlinePanel, setOnlinePanel] = useState<OnlinePanelState | null>(null);
  // Config mostrada no painel online (a do criador ao abrir o lobby; a da
  // sala quando o segundo jogador entra). null = ainda não se sabe a config
  // da sala (ex.: entrando com código, antes do 'joined' chegar) — nesse
  // caso o cabeçalho não mostra nenhuma config, em vez de mostrar a config
  // local do jogador como se fosse a da sala.
  const [onlineConfig, setOnlineConfig] = useState<OnlineRoomConfig | null>(null);
  // Espelho React da config de corrida p/ os controles da seção
  // "CRIE SUA SALA" do painel online (a fonte continua nos refs, que a
  // tela da CPU e a criação da sala leem).
  const [raceConfigUi, setRaceConfigUi] = useState<{ drone: boolean; checkpoints: boolean; rounds: 1 | 2 | 3 }>(
    { drone: true, checkpoints: true, rounds: 1 },
  );
  const onlineConfigLabel = (config: OnlineRoomConfig) =>
    `Melhor de ${config.rounds} • Drone: ${config.droneEnabled ? 'sim' : 'não'} • Checkpoints: ${config.checkpointsEnabled ? 'sim' : 'não'}`;
  // Aviso fino durante a corrida (ex.: oponente terminou, conexão caiu).
  const [onlineNotice, setOnlineNotice] = useState<string | null>(null);
  const clickCoordsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playCamFreeYRef = useRef(0); // offset manual da câmera Y em modo de jogo (scroll)

  const openHistory = useCallback(async () => {
    setShowHistory(true);
    setHistoryLoading(true);
    setHistoryMsg(null);
    try {
      const r = await fetch('/__editor/list-level-patch-history');
      if (r.ok) {
        const data = await r.json() as { snapshots: HistorySnapshot[] };
        setHistorySnapshots(data.snapshots ?? []);
      } else {
        setHistoryMsg(`Erro ${r.status} ao listar histórico`);
      }
    } catch (err) {
      setHistoryMsg(`Erro de rede ao listar histórico`);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const restoreHistorySnapshot = useCallback(async (file: string) => {
    if (!window.confirm(`Restaurar este snapshot? O estado atual será salvo no histórico antes da troca.`)) return;
    setHistoryLoading(true);
    setHistoryMsg(null);
    try {
      const r = await fetch('/__editor/restore-level-patch-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file }),
      });
      if (r.ok) {
        setHistoryMsg('Restaurado! Recarregando página...');
        // Recarrega para que a aplicação leia o novo level-patch.json desde o início.
        setTimeout(() => window.location.reload(), 700);
      } else {
        const txt = await r.text();
        setHistoryMsg(`Erro ${r.status} ao restaurar: ${txt.slice(0, 80)}`);
      }
    } catch (err) {
      setHistoryMsg(`Erro de rede ao restaurar`);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const openGallery = useCallback(async () => {
    // Sprites salvos no servidor
    let serverSprites: { name: string; url: string; onServer: boolean }[] = [];
    try {
      const resp = await fetch('/__editor/sprites');
      if (resp.ok) {
        const data = await resp.json() as { sprites: { name: string; url: string }[] };
        serverSprites = data.sprites.map(s => ({ ...s, onServer: true }));
      }
    } catch { /* sem sprites no servidor */ }

    // Atualiza ref de nomes do servidor
    galleryServerNamesRef.current = new Set(serverSprites.map(s => s.name));

    // Sprites usados na fase mas não no servidor
    const serverNames = galleryServerNamesRef.current;
    const levelSprites: { name: string; url: string; onServer: boolean }[] = [];
    const seenLevelNames = new Set<string>();
    for (const p of platformsRef.current) {
      if (
        p.type === 'sprite' &&
        p.customSpriteName &&
        p.customSpriteDataUrl &&
        !serverNames.has(p.customSpriteName) &&
        !seenLevelNames.has(p.customSpriteName)
      ) {
        seenLevelNames.add(p.customSpriteName);
        levelSprites.push({ name: p.customSpriteName, url: p.customSpriteDataUrl, onServer: false });
      }
    }

    setGallerySprites([...serverSprites, ...levelSprites]);
    setGalleryTypes([...galleryObjectTypesRef.current]);
    setShowGallery(true);
  }, []);

  const deleteGallerySprite = useCallback(async (spriteName: string, onServer: boolean, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onServer) {
      if (!window.confirm(`Deletar "${spriteName}" permanentemente?`)) return;
      try {
        await fetch('/__editor/delete-sprite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: spriteName }),
        });
        galleryServerNamesRef.current.delete(spriteName);
      } catch {
        // silencioso
      }
    }
    setGallerySprites(prev => prev.filter(s => s.name !== spriteName));
  }, []);

  const removeObjectTypeFromGallery = useCallback((type: string, e: React.MouseEvent) => {
    e.stopPropagation();
    galleryObjectTypesRef.current.delete(type);
    const types = [...galleryObjectTypesRef.current];
    fetch('/__editor/save-gallery-types', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ types }),
    }).catch(() => { /* silencioso */ });
    setGalleryTypes(prev => prev.filter(t => t !== type));
  }, []);

  const saveToGallery = useCallback(async (p: Platform) => {
    if (p.type === 'sprite' && p.customSpriteName && p.customSpriteDataUrl) {
      try {
        const resp = await fetch('/__editor/upload-sprite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: p.customSpriteName, dataUrl: p.customSpriteDataUrl }),
        });
        if (resp.ok) {
          galleryServerNamesRef.current.add(p.customSpriteName);
          editorCopiedMsgRef.current = { text: `✓ SALVO NA GALERIA: ${p.customSpriteName}`, until: Date.now() + 3000 };
        } else {
          editorCopiedMsgRef.current = { text: `✗ ERRO AO SALVAR SPRITE`, until: Date.now() + 3000 };
        }
      } catch {
        editorCopiedMsgRef.current = { text: `✗ ERRO AO SALVAR NA GALERIA`, until: Date.now() + 3000 };
      }
    } else if (p.type !== 'ground') {
      galleryObjectTypesRef.current.add(p.type);
      const types = [...galleryObjectTypesRef.current];
      fetch('/__editor/save-gallery-types', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ types }),
      }).catch(() => { /* silencioso */ });
      editorCopiedMsgRef.current = { text: `✓ [${p.type.toUpperCase()}] SALVO NA GALERIA`, until: Date.now() + 3000 };
    }
  }, []);

  const placeObjectType = useCallback((type: Platform['type']) => {
    setShowGallery(false);
    type DefaultDims = { w: number; h: number };
    const defaults: Record<string, DefaultDims> = {
      platform:    { w: 120, h: 20 },
      wall:        { w: 20,  h: 80 },
      obstacle:    { w: 40,  h: 40 },
      car:         { w: 180, h: 60 },
      tire:        { w: 40,  h: 60 },
      tireHideout: { w: 80,  h: 80 },
      box:         { w: 65,  h: 55 },
      pothole:     { w: 80,  h: 90 },
    };
    const dims = defaults[type] ?? { w: 60, h: 40 };
    const cx = editorCamXRef.current + CANVAS_W / 2;
    const cy = editorCamYRef.current + CANVAS_H / 2;
    const platform: Platform = {
      type,
      x: Math.round(cx - dims.w / 2),
      y: Math.round(Math.min(cy - dims.h / 2, GROUND_Y - dims.h)),
      w: dims.w,
      h: dims.h,
    };
    const snapshot = platformsRef.current.map(p => ({
      ...p,
      collisionBoxes: p.collisionBoxes ? p.collisionBoxes.map(b => ({
        ...b,
        slopeTop: b.slopeTop ? { ...b.slopeTop } : undefined,
      })) : undefined,
    })) as Platform[];
    editorUndoStackRef.current.push(snapshot);
    if (editorUndoStackRef.current.length > 50) editorUndoStackRef.current.shift();
    editorRedoStackRef.current = [];
    platformsRef.current = [...platformsRef.current, platform];
    saveSprites(platformsRef.current);
    if (gsRef.current) gsRef.current.platforms = platformsRef.current;
    const idx = platformsRef.current.length - 1;
    editorSelectedIdxRef.current = idx;
    editorSelectedIndicesRef.current = new Set([idx]);
    editorCollisionModeRef.current = false;
    editorCollisionBoxIdxRef.current = 0;
    editorCopiedMsgRef.current = { text: `✓ [${type.toUpperCase()}] COLOCADO`, until: Date.now() + 3000 };
  }, []);

  const placeGalleryObject = useCallback((obj: { label: string; template: Platform }) => {
    setShowGallery(false);
    const { template } = obj;
    const cx = editorCamXRef.current + CANVAS_W / 2;
    const cy = editorCamYRef.current + CANVAS_H / 2;
    const platform: Platform = {
      ...template,
      x: Math.round(cx - template.w / 2),
      y: Math.round(Math.min(cy - template.h / 2, GROUND_Y - template.h)),
    };
    const snapshot = platformsRef.current.map(p => ({
      ...p,
      collisionBoxes: p.collisionBoxes ? p.collisionBoxes.map(b => ({
        ...b,
        slopeTop: b.slopeTop ? { ...b.slopeTop } : undefined,
      })) : undefined,
    })) as Platform[];
    editorUndoStackRef.current.push(snapshot);
    if (editorUndoStackRef.current.length > 50) editorUndoStackRef.current.shift();
    editorRedoStackRef.current = [];
    platformsRef.current = [...platformsRef.current, platform];
    saveSprites(platformsRef.current);
    if (gsRef.current) gsRef.current.platforms = platformsRef.current;
    const idx = platformsRef.current.length - 1;
    editorSelectedIdxRef.current = idx;
    editorSelectedIndicesRef.current = new Set([idx]);
    editorCollisionModeRef.current = false;
    editorCollisionBoxIdxRef.current = 0;
    editorCopiedMsgRef.current = { text: `✓ [${obj.label.toUpperCase()}] COLOCADO`, until: Date.now() + 3000 };
  }, []);

  const removeGalleryObject = useCallback((idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const newObjs = galleryObjectsRef.current.filter((_, i) => i !== idx);
    galleryObjectsRef.current = newObjs;
    setGalleryObjects(newObjs);
    fetch('/__editor/save-gallery-objects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ objects: newObjs }),
    }).catch(() => { /* silencioso */ });
  }, []);

  const placeGallerySprite = useCallback((spriteName: string, spriteUrl: string) => {
    setShowGallery(false);
    const img = new Image();
    img.onload = () => {
      const processed = stripEditorSpriteBackground(img);
      const maxW = 180;
      const s = Math.min(1, maxW / img.naturalWidth);
      const w = Math.max(12, Math.round(img.naturalWidth * s));
      const h = Math.max(12, Math.round(img.naturalHeight * s));
      const cx = editorCamXRef.current + CANVAS_W / 2;
      const cy = editorCamYRef.current + CANVAS_H / 2;
      const platform: Platform = {
        type: 'sprite',
        x: Math.round(cx - w / 2),
        y: Math.round(Math.min(cy - h / 2, GROUND_Y - h)),
        w,
        h,
        customSpriteName: spriteName,
        customSpriteDataUrl: spriteUrl,
      };
      const snapshot = platformsRef.current.map(p => ({
        ...p,
        collisionBoxes: p.collisionBoxes ? p.collisionBoxes.map(b => ({
          ...b,
          slopeTop: b.slopeTop ? { ...b.slopeTop } : undefined,
        })) : undefined,
      })) as Platform[];
      editorUndoStackRef.current.push(snapshot);
      if (editorUndoStackRef.current.length > 50) editorUndoStackRef.current.shift();
      editorRedoStackRef.current = [];
      customSpriteImagesRef.current.set(spriteName, processed);
      platformsRef.current = [...platformsRef.current, platform];
      saveSprites(platformsRef.current);
      if (gsRef.current) gsRef.current.platforms = platformsRef.current;
      const idx = platformsRef.current.length - 1;
      editorSelectedIdxRef.current = idx;
      editorSelectedIndicesRef.current = new Set([idx]);
      editorCollisionModeRef.current = false;
      editorCollisionBoxIdxRef.current = 0;
      editorCopiedMsgRef.current = { text: `✓ SPRITE COLOCADO: ${spriteName}`, until: Date.now() + 3000 };
    };
    img.src = spriteUrl;
  }, []);

  const makeInitialState = useCallback((gameMode: GameState['gameMode'] = 'story'): GameState => ({
    player: makePlayer(),
    drone: makeDrone(),
    bullets: [],
    camera: { x: 0, y: 0 },
    platforms: gameMode === 'wall-test'
      ? generateWallTestLevel()
      : clonePlatformSnapshot(runtimeLevelSnapshotRef.current ?? platformsRef.current),
    gamePhase: 'menu',
    gameMode,
    raceDroneEnabled: gameMode === 'race' ? raceDroneEnabledRef.current : false,
    raceCheckpointsEnabled: gameMode === 'race' ? raceCheckpointsEnabledRef.current : false,
    raceRoundTarget: gameMode === 'race' ? raceRoundTargetRef.current : 1,
    raceRoundNumber: 1,
    racePlayerWins: 0,
    raceRivalWins: 0,
    score: 0,
    time: 0,
    particles: [],
    screenShake: 0,
    destroyedBoxIndices: [],
    fallingBoxes: [],
    flyingTires: [],
    destroyedTireIndices: [],
    dogs: gameMode === 'story' || gameMode === 'race' ? [
      {
        x: 19250,
        y: GROUND_Y - 75,
        w: 105,
        h: 75,
        vx: 3.0,
        facingRight: true,
        animState: 'run' as const,
        animTimer: 0,
        biteTimer: 0,
        biteCooldown: 0,
        patrolLeft: 19211,
        patrolRight: 20745,
        growlTimer: 2500,
        homeX: 19250,
        chaseTarget: null,
        returningHome: false,
      },
    ] : [],
    bystanders: gameMode === 'story' || gameMode === 'race'
      ? applyNpcVolumes(makeInitialBystanders())
      : [],
    junkyardHealthGiven: false,
    postJunkyardHealthGiven: false,
    secondCheckpointGiven: false,
    storyCheckpointX: 0,
    villageScreamTimer: 0,
    lives: PLAYER_LIVES,
    droneAlert: null,
    droneIntroduced: false,
    victoryTimer: 0,
    raceCountdownTimer: 0,
  }), []);

  const registerCustomSpriteImage = useCallback((platform: Platform) => {
    if (platform.type !== 'sprite' || !platform.customSpriteName || !platform.customSpriteDataUrl) return;
    const img = new Image();
    img.onload = () => {
      customSpriteImagesRef.current.set(platform.customSpriteName!, stripEditorSpriteBackground(img));
    };
    img.src = platform.customSpriteDataUrl;
    customSpriteImagesRef.current.set(platform.customSpriteName, img);
  }, []);

  // Limpa todos os inputs — chamado em todo respawn/reset para evitar teclas travadas
  const clearKeys = useCallback(() => {
    const k = keysRef.current;
    k.left = false; k.right = false; k.up = false; k.down = false;
    k.space = false; k.shift = false; k.z = false; k.c = false; k.dive = false;
    kbKeysRef.current = emptyPadKeys();
    padKeysRef.current = emptyPadKeys();
    // Botão do controle segurado através do reset só volta a agir depois
    // de solto (nada de ✕ grudado confirmando no menu e pulando na fase).
    padInputRef.current.latch();
    spaceJustPressed.current = false;
    zJustPressed.current = false;
    pauseUpJustPressed.current = false;
    pauseDownJustPressed.current = false;
    raceLeftJustPressed.current = false;
    raceRightJustPressed.current = false;
  }, []);

  const resetGame = useCallback((
    gameMode: GameState['gameMode'] = 'story',
    preserveMusic = false,
  ) => {
    // Restore the stable editor-configured level before starting every new
    // session. This is essential after a drone/box test or after leaving a
    // previous story/race run.
    const stablePlatforms = runtimeLevelSnapshotRef.current ?? platformsRef.current;
    runtimeLevelSnapshotRef.current = clonePlatformSnapshot(stablePlatforms);
    platformsRef.current = clonePlatformSnapshot(runtimeLevelSnapshotRef.current);

    // Ao iniciar modo história, garante que o modo editor não interfere
    if (gameMode === 'story' || gameMode === 'race') {
      editorTestModeRef.current = false;
      if (!preserveMusic) {
        stopBeat();
        setMusicType(phaseMusicType());
        startBeat();
      }
      initDogAmbient(dogGrowlUrl); // pré-carrega o grunido do cachorro em loop
    } else {
      stopBeat();
    }
    clearKeys();
    ghostEnabledRef.current = false;
    ghostPlayerRef.current = null;
    racePlayerRef.current = gameMode === 'race'
      ? createGhostPlayer(RACE_RIVAL_START_X, GROUND_Y - PLAYER_H)
      : null;
    raceDroneLeaderRef.current = 'player';
    raceDroneTargetRef.current = null;
    raceRoundWinnerRef.current = null;
    raceRoundLoserXRef.current = 80;
    raceInterRoundTransitionRef.current = false;
    raceCheckpointXRef.current = 0;
    raceReplayArmedRef.current = false;
    raceTictacSnapDoneRef.current = false;
    // Uma série nova (solo ou online) começa sem estado online pendente.
    // handleOnlineCountdown religa onlineActiveRef/onlineSeriesRef depois
    // de chamar resetGame — a ordem importa.
    onlineActiveRef.current = false;
    onlineFinishedRef.current = false;
    onlineAwaitingResultRef.current = false;
    onlineSeriesRef.current = false;
    onlineOpponentFinishedAtRef.current = null;
    onlineLastSnapshotSentRef.current = 0;
    onlineInterpolatorRef.current.reset();
    // Nova série: o painel do ranking (se aberto) fecha e o tempo
    // vencido anterior deixa de valer.
    rankingShownForSeriesRef.current = false;
    runTokenRequestedRef.current = false;
    runTokenRef.current = null;
    nextSplitRef.current = 0;
    splitQueueRef.current = [];
    splitSendingRef.current = false;
    rankingPanelOpenRef.current = false;
    setRankingPanel(null);
    setRankingPending(null);
    const isRace = gameMode === 'race';
    gsRef.current = {
      ...makeInitialState(gameMode),
      gamePhase: isRace ? 'race-countdown' : 'playing',
      raceCountdownTimer: isRace ? 3500 : 0,
    };
  }, [makeInitialState, clearKeys]);

  // Devolve a config local de corrida do jogador (a do submenu), guardada
  // ao entrar numa sala online (ver connectOnlineRoom). Idempotente: sem
  // snapshot guardado, não faz nada. A config da sala vale só para aquela
  // sala — ao sair, o submenu volta a mostrar a config do jogador.
  const restoreLocalRaceConfig = useCallback(() => {
    const saved = savedLocalRaceConfigRef.current;
    if (!saved) return;
    raceRoundTargetRef.current = saved.rounds;
    raceDroneEnabledRef.current = saved.droneEnabled;
    raceCheckpointsEnabledRef.current = saved.checkpointsEnabled;
    savedLocalRaceConfigRef.current = null;
  }, []);

  const resetToMenu = useCallback(() => {
    const editorTestSnapshot = editorTestSnapshotRef.current;
    const stablePlatforms = editorTestSnapshot ?? runtimeLevelSnapshotRef.current ?? platformsRef.current;
    const restoredPlatforms = clonePlatformSnapshot(stablePlatforms);
    platformsRef.current = restoredPlatforms;
    runtimeLevelSnapshotRef.current = clonePlatformSnapshot(restoredPlatforms);
    editorTestSnapshotRef.current = null;
    editorTestModeRef.current = false;
    editorRealStoryModeRef.current = false;
    editorDroneEnabledRef.current = false;
    stopDogAmbient();
    clearKeys();
    rankingShownForSeriesRef.current = false;
    runTokenRequestedRef.current = false;
    runTokenRef.current = null;
    nextSplitRef.current = 0;
    splitQueueRef.current = [];
    splitSendingRef.current = false;
    rankingPanelOpenRef.current = false;
    setRankingPanel(null);
    setRankingPending(null);
    // Sair para o menu encerra a sala online (se houver): fecha o socket
    // e limpa o lobby/resultado. Quem sai no meio de uma corrida online
    // já mandou finish com dnf antes (pausa/gameover) ou o servidor vê
    // o fechamento e dá W.O. ao oponente.
    if (onlineClientRef.current) {
      try { onlineClientRef.current.close(); } catch { /* ignore */ }
      onlineClientRef.current = null;
    }
    onlineSlotRef.current = null;
    onlineActiveRef.current = false;
    onlineFinishedRef.current = false;
    onlineAwaitingResultRef.current = false;
    onlineSeriesRef.current = false;
    onlineSeriesWinsRef.current = { me: 0, opponent: 0 };
    onlineOpponentFinishedAtRef.current = null;
    onlineRoomPublicRef.current = false;
    onlineWaitingCreatorRef.current = false;
    onlineJoinFromListRef.current = false;
    onlineListJoinRoomRef.current = null;
    onlineListJoinRetryRef.current = null;
    if (roomHeartbeatRef.current) {
      clearInterval(roomHeartbeatRef.current);
      roomHeartbeatRef.current = null;
    }
    onlinePanelOpenRef.current = false;
    setOnlinePanel(null);
    setOnlineNotice(null);
    restoreLocalRaceConfig();
    gsRef.current = { ...makeInitialState('story'), gamePhase: 'menu' };
  }, [makeInitialState, clearKeys, restoreLocalRaceConfig]);

  // ── Fase 2 — Sangue Frio ───────────────────────────────────────────────
  // Estado próprio em fase2Ref; o gs vira só uma "casca" com
  // gamePhase:'fase2' apontando p/ as entidades da fase 2 (drawPlayer/
  // drawDrone leem gs.player/gs.drone/gs.camera). Nada da fase 1 roda:
  // sem token/splits de ranking, sem checkpoints por X, sem respawn que
  // reconstrói a fase 1. Editor/online/CPU/treino intocados.
  const startFase2 = useCallback((skipIntro = false, warpX: number | null = null) => {
    stopDenteVoices();
    preloadFase2Voices();
    preloadFase2Ambient();
    stopFase2Ambient();
    fase2LaserPrevRef.current = null;
    const f2 = createFase2State(makePlayer, makeDrone, skipIntro);
    if (warpX !== null) debugWarpFase2(f2, warpX);
    fase2Ref.current = f2;
    fase2ClickRef.current = null;
    storyMenuOpenRef.current = false;
    editorTestModeRef.current = false;
    stopDogAmbient();
    clearKeys();
    if (!menuMutedRef.current) {
      stopBeat();
      setMusicType('fase2');
      startBeat();
    }
    gsRef.current = {
      ...makeInitialState('story'),
      gamePhase: 'fase2',
      player: f2.player,
      drone: f2.drone,
      platforms: f2.platforms,
      camera: f2.camera,
      bullets: f2.bullets,
      particles: f2.particles,
      lives: f2.lives,
    };
  }, [makeInitialState, clearKeys]);

  // Sons da fase 2 reaproveitando os eventos existentes da fase 1.
  // Respiração correndo (Cris, 2026-12-27): iguala o ofego da Fase 1
  // nas Fases 2/3. `running` = correndo no chão de verdade; fora disso
  // o timer volta cheio e o ciclo silencia (pausa/morte/cena/fim entram
  // como running=false). Volumes seguem o volume do editor (horacio).
  const updateBreath = (
    key: string, running: boolean, intervalMs: number, dtMs: number,
    play: (vol: number) => void, baseVol: number,
  ) => {
    if (!running) { breathTimersRef.current[key] = intervalMs; return; }
    const t = (breathTimersRef.current[key] ?? intervalMs) + dtMs;
    if (t >= intervalMs) {
      breathTimersRef.current[key] = t % intervalMs;
      play(baseVol * horacioVolumeRef.current);
    } else {
      breathTimersRef.current[key] = t;
    }
  };

  // Passos: ritmo natural do arquivo dele (~285ms entre pisadas) ->
  // 290ms p/ Prata/Jay; Palito mais espaçado (350ms), na mesma
  // proporção da respiração dele (780/650). Volume abaixo da
  // respiração, mais baixo ainda na furtividade da Fase 2.
  const updateFootsteps = (
    key: string, running: boolean, intervalMs: number, dtMs: number, baseVol: number,
  ) => {
    if (!running) { footTimersRef.current[key] = intervalMs; return; }
    const t = (footTimersRef.current[key] ?? intervalMs) + dtMs;
    if (t >= intervalMs) {
      footTimersRef.current[key] = t % intervalMs;
      playFootstep(baseVol * horacioVolumeRef.current);
    } else {
      footTimersRef.current[key] = t;
    }
  };

  const handleFase2Events = (events: Fase2Event[]) => {
    for (const ev of events) {
      switch (ev) {
        case 'alert': playPlim(0.3); break;
        case 'detected': playFase2CameraAlarm(); break; // sirene B: uma vez, no fechamento da detecção (nos guardas, durante o rádio, antes do tiro)
        case 'collect': playMedicinePackagePickup(0.16); break; // pacote couro/tecido
        case 'checkpoint': playCheckpoint(0.4); break;
        case 'shot': playDroneShot(0.45); break; // só o drone é laser
        case 'hit': playHit(); break;
        case 'death': playDeath(); break;
        case 'execShot': stopBeat(); playDroneShot(0.8); break; // execução do drone + silêncio no beco
        case 'execEnd':
          if (!menuMutedRef.current) { setMusicType('fase2'); startBeat(); }
          break;
        case 'guardShot': playPistolShot(0.68); break; // pistola da Jay na cena do guarda
        case 'jalecoVoice': playFase2Voice('/sounds/voices/fase2/jaleco-nao-por-favor-v3.mp3'); break;
        case 'guardVoice': playFase2Voice('/sounds/voices/fase2/guarda-nao-se-mexa-v2.mp3'); break;
        case 'guardPain': playEnemyPain(0.22); break; // mesma Dor 1 dos capangas da Fase 3
        case 'guardBackup': playFase2Voice('/sounds/voices/fase2/guarda-preciso-reforcos-v1.mp3'); break; // "Preciso de reforços!" (voz Neto)
        case 'jalecoPain': playEnemyPain(0.22); break; // grito de dor do capanga ao morrer no beco
        case 'guardDeath': playDentePain(0.26); break; // grito de morte do Dente no tiro final do guarda
        case 'guardRifleShot': playRifleShot(0.58); break; // fuzil do guarda
        case 'knifeThrow': playKnifeThrow(0.4); break;
        case 'knife': playMetalHit(0.55); break; // faca na lente do drone
        case 'countdownZero': playPlim(0.5); break;
        case 'door': playCheckpoint(0.5); break;
        case 'finish': stopBeat(); break; // sem clima de vitória
        case 'gameover': stopBeat(); break;
      }
    }
  };

  // Atalho discreto p/ teste/screenshot: ?fase2=1 abre direto na fase 2
  // (com intro); &x=NNNN posiciona no trecho; &intro=0 pula a intro.
  // Espera o level-patch carregar p/ não disputar o gs com a inicialização.
  useEffect(() => {
    let params: URLSearchParams;
    try { params = new URLSearchParams(window.location.search); } catch { return; }
    if (params.get('fase2') !== '1') return;
    const warpRaw = params.get('x');
    const warpX = warpRaw !== null && Number.isFinite(Number(warpRaw)) ? Number(warpRaw) : null;
    const skipIntro = warpX !== null || params.get('intro') === '0';
    let waited = 0;
    const id = window.setInterval(() => {
      waited += 100;
      if (levelPatchLoadedRef.current || waited >= 3000) {
        window.clearInterval(id);
        startFase2(skipIntro, warpX);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [startFase2]);

  // ── Fase 3 — O Peso do Gatilho ──────────────────────────────────────────
  // Acesso pela seleção do Modo História (Fase 3, aberta p/ teste como a
  // Fase 2) e pelo atalho ?fase3=1 (&act=tiroteio|trecho2..trecho15|telhado1..4|dente
  // ao trecho; atos antigos do galpão caem no trecho final). Sem ranking.
  // Fase 1/fase 2/online intocados.
  const startFase3 = useCallback((act: string | null = null) => {
    stopDenteVoices();
    preloadFase3Voices();
    const f3 = createFase3State(false, characterVoicesRef.current);
    if (act) debugWarpFase3(f3, act);
    fase3VoiceStopSeqRef.current = f3.voiceStopSeq;
    fase3Ref.current = f3;
    storyMenuOpenRef.current = false;
    editorTestModeRef.current = false;
    stopDogAmbient();
    clearKeys();
    // Música de fundo da Fase 3 (Cris, 2026-12-25, faixa que ele
    // enviou): loop contínuo da entrada até menu/fim. Troca de
    // trecho e respawn são internos ao estado e não passam por
    // aqui, então não reiniciam; pausa usa o duck forte padrão;
    // volume das opções segue no musicBus. Restart pela tela de
    // game over é entrada nova e recomeça a faixa, como a fase.
    stopBeat();
    fase3MusicRef.current = 'battleground';
    if (!menuMutedRef.current) {
      setMusicType('battleground');
      startBeat();
    }
    gsRef.current = {
      ...makeInitialState('story'),
      gamePhase: 'fase3',
    };
  }, [makeInitialState, clearKeys]);

  const handleFase3Events = (events: Fase3Event[]) => {
    consumeFase3VoiceCues();
    let crateBreakSoundDone = false; // várias caixas num tiro: um baque legível
    // Durante a fala do Dente, o fogo da retaguarda cai p/ ~38%
    // do volume de fundo aprovado; a voz fica em primeiro plano.
    const sc = fase3Ref.current?.denteScene;
    // Dente aparece: a Battleground abaixa em fade-out e a
    // musiquinha tensa do duelo surge em fade-in (Cris,
    // 2026-12-25). Retry pós-falha: o silêncio do impacto calou
    // tudo, a aproximação traz a Battleground de volta e o
    // crossfade se repete a cada tentativa — sem isto a tensão
    // só existia na primeira chegada ao duelo.
    if (events.includes('silence')) fase3MusicRef.current = 'silenced';
    else if (sc && sc.phase !== 'retaguarda' && fase3MusicRef.current !== 'dente' && !menuMutedRef.current) {
      fase3MusicRef.current = 'dente';
      crossfadeBeatTo('dente', 1.8, 2.4);
    } else if (!sc && fase3MusicRef.current !== 'battleground'
      && fase3Ref.current?.act === 'tiroteio' && !menuMutedRef.current) {
      fase3MusicRef.current = 'battleground';
      crossfadeBeatTo('battleground', 0.8, 1.2);
    }
    const denteSpeaking = characterVoicesRef.current && !!sc && (
      (sc.phase === 'provoca0' && sc.t <= DENTE_VOICE0_DURATION)
      || (sc.phase === 'provoca1' && sc.t <= DENTE_VOICE1_DURATION)
      || (sc.phase === 'provoca2' && sc.t <= DENTE_VOICE2_DURATION));
    const duck = denteSpeaking ? 0.38 : 1;
    // Mix da música: duck leve enquanto alguém fala; no duelo a
    // tensão fica audível (0,85 — antes 0,30 a enterrava sob o
    // fogo da retaguarda e ela parecia não existir) e só abaixa
    // de verdade sob a voz do Dente (0,40).
    const voiceActive = (!!heroVoiceRef.current && !heroVoiceRef.current.paused && !heroVoiceRef.current.ended)
      || enemyVoiceRefs.current.some((a) => !!a && !a.paused && !a.ended)
      || denteVoiceActiveRef.current !== null;
    setMusicLevelFactor(sc && fase3MusicRef.current === 'dente' ? (denteSpeaking ? 0.40 : 0.85) : voiceActive ? 0.55 : 1);
    for (const ev of events) {
      switch (ev) {
        case 'jayShot': playPistolShot(0.58); break; // pistola D da Jay
        case 'palitoShot': playSniperShot(0.72); break;
        // automático gastando munição real: na tela volume normal,
        // fora dela atenuado p/ ler como retaguarda (Cris, 2026-12-25)
        case 'autoJayShot': playPistolShot(0.50, true); break;
        case 'autoJayShotFar': playPistolShot(0.26, true); break;
        case 'autoPalitoShot': playSniperShot(0.62, true); break;
        case 'autoPalitoShotFar': playSniperShot(0.34, true); break;
        case 'autoJayReload': playPistolReload(0.42); break;
        case 'autoJayReloadFar': playPistolReload(0.22); break;
        case 'autoPalitoReload': playSniperReload(0.40); break;
        case 'autoPalitoReloadFar': playSniperReload(0.22); break;
        case 'autoEmpty': playDryClick(0.45); break;
        case 'autoEmptyFar': playDryClick(0.24); break;
        // cena final: fundo pausado, bem abaixo do tiro do Prata
        case 'finalJayShot': playPistolShot(0.34 * duck, true); break;
        case 'finalPalitoShot': playSniperShot(0.42 * duck, true); break;
        case 'finalShotgunShot': playShotgunShot(0.48 * duck, true); break;
        case 'finalSmgShot': playSmgShot(0.22 * duck, true); break;
        case 'finalJayReload': playPistolReload(0.30 * duck); break;
        case 'finalPalitoReload': playSniperReload(0.30 * duck); break;
        case 'prataShot': playPistolShot(0.62); break; // duelo com o Dente
        case 'enemyPistolShot': playPistolShot(0.34 * duck, true); break;
        case 'enemyShotgunShot': playShotgunShot(0.52, true); break;
        case 'enemySmgShot': playSmgShot(0.30, true); break;
        case 'enemySniperShot': playSniperShot(0.48, true); break;
        case 'hit': playHit(0.5); break;
        case 'playerHit': playHit(); break;
        case 'grenade': playDryClick(0.20); break; // pino/arremesso, sem som de queda
        case 'explosion': playGrenadeExplosion(0.78); break;
        case 'bombExplosion': playBombExplosion(0.86); break; // ponte: só explosão
        case 'estalo': playPlim(0.5); break;
        case 'silence': stopBeat(); break; // silêncio depois do tiro no Dente
        case 'jayReload': playPistolReload(0.48); break;
        case 'palitoReload': playSniperReload(0.46); break;
        case 'empty': playDryClick(0.5); break;
        case 'swap': stopLongWeaponSounds(); playPlim(0.4); break;
        case 'pistolAmmoPickup': playPistolAmmoPickup(0.18); break;
        case 'palitoAmmoBoxPickup': playPalitoAmmoBoxPickup(0.20); break;
        case 'medkitPickup': playMedkitPickup(0.16); break;
        case 'weaponPickup': stopLongWeaponSounds(); playWeaponPickup(0.23); break;
        case 'enemyPain': playEnemyPain(0.18); break; // Dor 1, vozes limitadas
        case 'dentePain': playDentePain(0.26); break; // Dor 4
        case 'denteFall': playDenteFall(0.30); break; // Corpo caindo 1
        case 'denteShot': playPistolShot(0.62); break; // pistola do Dente de perto, no clarão
        case 'denteVoice0': playDenteVoice(2); break;
        case 'denteVoice1': playDenteVoice(0); break;
        case 'denteVoice2': playDenteVoice(1); break;
        case 'prataScream': playGritoBuraco(0.42); break; // mesmo grito do bueiro da Fase 1, mesmo volume
        case 'prataFall': playDenteFall(0.30); break; // baque do corpo do Prata ao assentar
        case 'knife': playKnifeThrow(0.30); break; // facada do capanga ao atravessar
        case 'knifeThrow': playKnifeThrow(0.42); break; // lançamento 1 seco/curto
        case 'knifeBodyHit': playKnifeBodyHit(0.34); break; // cravar no corpo 2
        case 'knifeHit': playMetalHit(0.5); break; // superfície: metal atual
        case 'knifePickup': playKnifePickup(0.18); break; // lâmina raspando
        case 'shotgunShot': playShotgunShot(0.78); break; // 12 + pump
        case 'smgShot': playSmgShot(0.38); break; // uma fatia por bala da rajada
        case 'crateHit': playBoxHit(0.45); break;
        case 'crateBreak':
          if (!crateBreakSoundDone) { crateBreakSoundDone = true; playBoxHit(0.85); }
          break;
        case 'carHit': playCarHit(0.5); break;
        case 'tireBreak': playTireHit(0.7 * (sfxCategoryVolumesRef.current['tire'] ?? 1)); break;
        case 'death':
          stopDenteVoices(); stopLongWeaponSounds(); playDeath();
          // Com vidas, é respawn: a música continua de onde está,
          // sem reiniciar. Só o game over (fim da entrada) para.
          if (fase3Ref.current?.act === 'gameover') stopBeat();
          break;
        case 'finish': stopDenteVoices(); stopLongWeaponSounds(); stopBeat(); break;
      }
    }
  };

  useEffect(() => {
    let params: URLSearchParams;
    try { params = new URLSearchParams(window.location.search); } catch { return; }
    if (params.get('fase3') !== '1') return;
    const act = params.get('act');
    let waited = 0;
    const id = window.setInterval(() => {
      waited += 100;
      if (levelPatchLoadedRef.current || waited >= 3000) {
        window.clearInterval(id);
        startFase3(act);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [startFase3]);

  // ── Fase 4 — Sem Volta (cap. 8) ─────────────────────────────────────────
  // Lateral completa (3 faixas) em BACKUP desde 2026-12-29: fora da
  // seleção, só pelo atalho ?fase4=1&cam=lateral (&act=ruas|feira|zona|
  // perseguicao|parque|beco|escadaria|onibus|final ou &x=NNNN).
  // Branch backup-fase4-lateral guarda a versão refinada original.
  const startFase4 = useCallback((warp: string | null = null) => {
    stopDenteVoices();
    stopFase2Ambient();
    const f4 = createFase4State(warp);
    fase4Ref.current = f4;
    fase4bRef.current = null;
    fase4cRef.current = null;
    storyMenuOpenRef.current = false;
    editorTestModeRef.current = false;
    stopDogAmbient();
    clearKeys();
    stopBeat();
    setFase4Engine(false);
    setFase4Siren(false);
    if (warp && warp !== 'abertura' && !menuMutedRef.current) {
      setMusicType('battleground');
      startBeat();
    }
    gsRef.current = {
      ...makeInitialState('story'),
      gamePhase: 'fase4',
    };
  }, [makeInitialState, clearKeys]);

  // 3/4 da Fase 4 em BACKUP (fora da seleção, ?fase4=1&cam=34):
  // mesmo gamePhase 'fase4' p/ reusar pausa/touch/som; estado em fase4b.ts.
  const startFase4b = useCallback(() => {
    stopDenteVoices();
    stopFase2Ambient();
    fase4Ref.current = null;
    fase4bRef.current = createFase4bState();
    fase4cRef.current = null;
    storyMenuOpenRef.current = false;
    editorTestModeRef.current = false;
    stopDogAmbient();
    clearKeys();
    stopBeat();
    setFase4Engine(false);
    setFase4Siren(false);
    if (!menuMutedRef.current) {
      setMusicType('battleground');
      startBeat();
    }
    gsRef.current = {
      ...makeInitialState('story'),
      gamePhase: 'fase4',
    };
  }, [makeInitialState, clearKeys]);

  // Fase 4 OFICIAL por enquanto (decisão do Cris em 2026-12-29): estilo
  // Road Rash pseudo-3D, seleção do Modo História e ?fase4=1 (ou
  // &cam=rr). Lateral e 3/4 seguem em backup por link direto.
  // Mesmo gamePhase 'fase4' p/ reusar pausa/touch/som; estado em fase4c.ts.
  const startFase4c = useCallback(() => {
    stopDenteVoices();
    stopFase2Ambient();
    fase4Ref.current = null;
    fase4bRef.current = null;
    fase4cRef.current = createFase4cState();
    storyMenuOpenRef.current = false;
    editorTestModeRef.current = false;
    stopDogAmbient();
    clearKeys();
    stopBeat();
    setFase4Engine(false);
    setFase4Siren(false);
    if (!menuMutedRef.current) {
      setMusicType('battleground');
      startBeat();
    }
    gsRef.current = {
      ...makeInitialState('story'),
      gamePhase: 'fase4',
    };
  }, [makeInitialState, clearKeys]);

  const handleFase4Events = (events: Fase4Event[]) => {
    for (const ev of events) {
      switch (ev) {
        case 'shot': playPistolShot(0.58); break; // pistola D da Jay, igual à Fase 3
        case 'reload': playPistolReload(0.48); break;
        case 'empty': playDryClick(0.5); break;
        case 'hit': playHit(); break;
        case 'crash': playCarHit(0.62); break;
        case 'knock': playBoxHit(0.6); break;
        case 'checkpoint': playCheckpoint(0.4); break;
        case 'engineStart': setFase4Engine(true, 0.15); break;
        case 'siren': setFase4Siren(true, 0.6); break;
        case 'skid': playFase4Skid(0.3); break;
        case 'fish': playBoxHit(0.4); break;
        case 'droneDown': stopFase4DroneLaser(); playMetalHit(0.55); break;
        case 'droneLaser': playFase4DroneLaser(0.62); break;
        case 'carDown': playTireHit(0.7); break;
        case 'clank': playMetalHit(0.8); break;
        case 'horn': playFase4Horn(0.34); break;
        case 'leitor': playPlim(0.5); break;
        case 'gas': playPlim(0.25); break;
        case 'cameraOrbit': playCameraOrbitWhoosh(0.32); break;
        case 'death':
          stopFase4DroneLaser();
          playDeath();
          if (fase4Ref.current?.act === 'gameover') {
            stopBeat(); setFase4Engine(false); setFase4Siren(false);
          }
          break;
        case 'musicStart':
          if (!menuMutedRef.current) { setMusicType('battleground'); startBeat(); }
          break;
        case 'musicStop': stopBeat(); break;
        case 'finish': stopFase4DroneLaser(); stopBeat(); setFase4Engine(false); setFase4Siren(false); break;
      }
    }
  };

  useEffect(() => {
    let params: URLSearchParams;
    try { params = new URLSearchParams(window.location.search); } catch { return; }
    if (params.get('fase4') !== '1') return;
    const warp = params.get('act') ?? params.get('x');
    const cam34 = params.get('cam') === '34';
    const camLateral = params.get('cam') === 'lateral';
    let waited = 0;
    const id = window.setInterval(() => {
      waited += 100;
      if (levelPatchLoadedRef.current || waited >= 3000) {
        window.clearInterval(id);
        if (camLateral) startFase4(warp); else if (cam34) startFase4b(); else startFase4c();
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [startFase4, startFase4b, startFase4c]);

  // ── Corrida 1v1 ao vivo — handlers e fluxo da sala ─────────────────────
  // O servidor é o árbitro: largada (startsAt), resultado e W.O. vêm dele.
  // O cliente só envia snapshots/finish e desenha o oponente via interpolador.
  const closeOnlinePanel = useCallback(() => {
    if (onlineClientRef.current) {
      try { onlineClientRef.current.close(); } catch { /* ignore */ }
      onlineClientRef.current = null;
    }
    onlineSlotRef.current = null;
    onlineOpponentNicknameRef.current = null;
    onlineActiveRef.current = false;
    onlineFinishedRef.current = false;
    onlineAwaitingResultRef.current = false;
    onlineSeriesRef.current = false;
    onlineSeriesWinsRef.current = { me: 0, opponent: 0 };
    onlineOpponentFinishedAtRef.current = null;
    onlineRoomPublicRef.current = false;
    onlineWaitingCreatorRef.current = false;
    onlineJoinFromListRef.current = false;
    onlineListJoinRoomRef.current = null;
    onlineListJoinRetryRef.current = null;
    if (roomHeartbeatRef.current) {
      clearInterval(roomHeartbeatRef.current);
      roomHeartbeatRef.current = null;
    }
    onlinePanelOpenRef.current = false;
    setOnlinePanel(null);
    setOnlineNotice(null);
    restoreLocalRaceConfig();
  }, [restoreLocalRaceConfig]);

  const openOnlineLobby = useCallback(() => {
    raceMenuOpenRef.current = false;
    setRaceConfigUi({
      drone: raceDroneEnabledRef.current,
      checkpoints: raceCheckpointsEnabledRef.current,
      rounds: raceRoundTargetRef.current,
    });
    onlinePanelOpenRef.current = true;
    setOnlineNotice(null);
    // O lobby mostra a config atual do painel de corrida — é ela que vai
    // valer na sala se eu criar (o segundo jogador recebe ela ao entrar).
    setOnlineConfig({
      rounds: raceRoundTargetRef.current,
      droneEnabled: raceDroneEnabledRef.current,
      checkpointsEnabled: raceCheckpointsEnabledRef.current,
    });
    setOnlinePanel({
      mode: 'lobby',
      roomCode: '',
      error: isOnlineConfigured()
        ? null
        : 'Servidor online ainda não configurado. O 1v1 só funciona depois do deploy do Worker na Cloudflare.',
    });
  }, []);

  const handleOnlineCountdown = useCallback((startsAt: number) => {
    // A config da corrida online é a da SALA (a do criador): Melhor de
    // 1/2/3, drone e checkpoints valem o que ele escolheu no painel de
    // corrida — nada é travado aqui.
    const config = onlineRoomConfigRef.current;
    raceDroneEnabledRef.current = config.droneEnabled;
    raceCheckpointsEnabledRef.current = config.checkpointsEnabled;
    raceRoundTargetRef.current = config.rounds;
    // O resetGame zera o placar da série: restaura as vitórias acumuladas.
    const seriesWins = { ...onlineSeriesWinsRef.current };
    resetGame('race');
    const gs0 = gsRef.current;
    if (gs0) {
      // Largada um atrás do outro, de verdade e igual nas duas telas:
      // quem criou a sala (slot 1) larga na frente (x=140), o convidado
      // (slot 2) atrás (x=80) — e fica assim, sem se mexer sozinho.
      const mySlot = onlineSlotRef.current ?? 1;
      gs0.player.x = mySlot === 1 ? 140 : 80;
      if (racePlayerRef.current) {
        racePlayerRef.current.x = mySlot === 1 ? 80 : 140;
      }
      gs0.raceRoundTarget = config.rounds;
      gs0.racePlayerWins = seriesWins.me;
      gs0.raceRivalWins = seriesWins.opponent;
      gs0.raceRoundNumber = Math.min(seriesWins.me + seriesWins.opponent + 1, config.rounds * 2 - 1);
    }
    onlineSeriesRef.current = true;
    onlineActiveRef.current = true;
    onlineFinishedRef.current = false;
    onlineAwaitingResultRef.current = false;
    onlineOpponentFinishedAtRef.current = null;
    onlineLastSnapshotSentRef.current = 0;
    onlineInterpolatorRef.current.reset();
    // Round novo = resultado novo: a chave de deduplicação do resultado
    // anterior não pode bloquear o resultado deste round.
    onlineProcessedResultKeyRef.current = null;
    onlinePanelOpenRef.current = false;
    setOnlinePanel(null);
    setOnlineNotice(null); // o topo em uma linha do HUD mostra sala/nomes/round/tempo
    const gs = gsRef.current;
    if (gs) {
      gs.gamePhase = 'race-countdown';
      // Largada pelo relógio do servidor: o tempo restante real, não 3,5 s fixos.
      gs.raceCountdownTimer = Math.max(500, startsAt - Date.now());
    }
  }, [resetGame]);

  // ── Navegador de salas: busca a lista pública no servidor. ──────────
  // Só atualiza o painel se ele ainda estiver na lista (a resposta pode
  // chegar depois de o jogador ter saído dela).
  const refreshRoomList = useCallback(() => {
    if (!isOnlineConfigured()) return;
    void listPublicRooms(getMultiplayerHost())
      .then((rooms) => {
        // Preserva um erro de join anterior: antes, a atualização da
        // lista apagava o erro (error: null) assim que o fetch resolvia
        // — o join falhava e o jogador voltava para a lista sem nenhuma
        // mensagem, sem saber o que aconteceu.
        setOnlinePanel((prev) =>
          prev && prev.mode === 'rooms' ? { ...prev, rooms, loading: false } : prev,
        );
      })
      .catch(() => {
        setOnlinePanel((prev) =>
          prev && prev.mode === 'rooms'
            ? { ...prev, loading: false, error: prev.error ?? 'Não foi possível carregar as salas. Verifique a conexão.' }
            : prev,
        );
      });
  }, []);

  // ── Resultado do round (servidor é o árbitro) ───────────────────────
  // Extraído do onRoundResult para ser reusado no reanexo: quando o
  // socket cai e volta, o servidor reenvia 'joined' com o lastResult do
  // round já decidido — sem reprocessar aqui, o jogador que reconectou
  // depois do fim ficaria correndo sozinho sem resultado na tela. A
  // guarda de deduplicação impede contar a vitória duas vezes quando o
  // mesmo resultado chega via 'round-result' E via 'joined' (a chave
  // zera a cada largada, em handleOnlineCountdown e connectOnlineRoom).
  const handleOnlineRoundResult = useCallback((result: RoundResultPayload) => {
    const key = `${result.reason}|${result.winnerSlot}|${result.times[1] ?? ''}|${result.times[2] ?? ''}|${result.dnfSlots.join(',')}`;
    if (onlineProcessedResultKeyRef.current === key) return;
    onlineProcessedResultKeyRef.current = key;
    const mySlot = onlineSlotRef.current;
    const winner: 'me' | 'opponent' = mySlot !== null && result.winnerSlot === mySlot ? 'me' : 'opponent';
    const myTime = mySlot !== null ? result.times[mySlot] : null;
    const oppSlot: PlayerSlot = mySlot === 1 ? 2 : 1;
    const opponentTime = result.times[oppSlot];
    // Quem realmente desistiu (DNF): o servidor marca em dnfSlots.
    // Sem isso, o vencedor por W.O. — que também não tem tempo —
    // apareceria como "desistiu" no modal de resultado.
    const myDnf = mySlot !== null && result.dnfSlots.includes(mySlot);
    const opponentDnf = result.dnfSlots.includes(oppSlot);
    onlineActiveRef.current = false;
    onlineAwaitingResultRef.current = false;
    // ── Série (Melhor de N): o round acabou, a série nem sempre. ──────
    // Acumula a vitória do round; se ninguém atingiu o alvo, os dois
    // clientes pedem revanche sozinhos e o servidor larga o próximo
    // round (mesmo fluxo do botão REVANCHE). Só mostra o modal de
    // resultado final quando a série acabar. W.O. sempre encerra a
    // série, porque o oponente não está mais na sala.
    const seriesTarget = onlineRoomConfigRef.current.rounds;
    if (winner === 'me') onlineSeriesWinsRef.current.me += 1;
    else onlineSeriesWinsRef.current.opponent += 1;
    const seriesWins = { ...onlineSeriesWinsRef.current };
    const seriesOver =
      result.reason === 'walkover' ||
      seriesWins.me >= seriesTarget ||
      seriesWins.opponent >= seriesTarget;
    if (!seriesOver) {
      onlinePanelOpenRef.current = true;
      setOnlineNotice(null);
      setOnlinePanel({
        mode: 'waiting',
        roomCode: (onlineClientRef.current?.roomCode ?? '').toUpperCase(),
        opponentNickname: onlineOpponentNicknameRef.current,
        rematch: true,
        error: null,
        seriesScore: seriesWins,
        isPublic: onlineRoomPublicRef.current,
      });
      const gs = gsRef.current;
      if (gs) {
        gs.raceRoundTarget = seriesTarget;
        gs.racePlayerWins = seriesWins.me;
        gs.raceRivalWins = seriesWins.opponent;
        gs.raceRoundNumber = Math.min(seriesWins.me + seriesWins.opponent + 1, seriesTarget * 2 - 1);
        raceRoundWinnerRef.current = winner === 'me' ? 'player' : 'rival';
        if (gs.gamePhase === 'playing' || gs.gamePhase === 'race-countdown' || gs.gamePhase === 'gameover') {
          gs.gamePhase = 'victory';
          gs.victoryTimer = 2400;
        }
      }
      // Próximo round da série: pede revanche sozinho, sem esperar clique.
      onlineClientRef.current?.sendRematch();
      return;
    }
    // Série acabou: zera o placar para a próxima série (Revanche) começar do zero.
    onlineSeriesWinsRef.current = { me: 0, opponent: 0 };
    onlinePanelOpenRef.current = true;
    setOnlineNotice(null);
    setOnlinePanel({
      mode: 'result',
      roomCode: (onlineClientRef.current?.roomCode ?? '').toUpperCase(),
      opponentNickname: onlineOpponentNicknameRef.current,
      winner,
      myTime,
      opponentTime,
      myDnf,
      opponentDnf,
      reason: result.reason,
      seriesScore: seriesWins,
    });
    const gs = gsRef.current;
    if (gs) {
      gs.raceRoundTarget = seriesTarget;
      gs.racePlayerWins = seriesWins.me;
      gs.raceRivalWins = seriesWins.opponent;
      raceRoundWinnerRef.current = winner === 'me' ? 'player' : 'rival';
      if (gs.gamePhase === 'playing' || gs.gamePhase === 'race-countdown') {
        gs.gamePhase = 'victory';
        gs.victoryTimer = 2400;
        stopBeat();
        if (winner === 'me') playVictory();
      } else if (gs.gamePhase === 'victory') {
        gs.victoryTimer = 2400;
      }
    }
  }, []);

  const makeOnlineHandlers = useCallback((): OnlineRaceHandlers => ({
    onJoined: (payload: JoinedPayload) => {
      onlineSlotRef.current = payload.slot;
      if (payload.opponent) onlineOpponentNicknameRef.current = payload.opponent.nickname;
      // Config da sala (a do criador): quem entra guarda ela para a
      // largada usar drone/checkpoints/voltas certos (handleOnlineCountdown
      // aplica nas refs da corrida). NÃO sobrescreve as refs da corrida
      // aqui: elas são a config LOCAL do jogador (a do submenu) — sem
      // isso, entrar numa sala trocava a config local dele pela da sala.
      const config = normalizeRoomConfig(payload.config);
      onlineRoomConfigRef.current = config;
      setOnlineConfig(config);
      // Reconexão: o servidor reenvia 'joined' com a fase ATUAL da sala
      // (o PartySocket reconecta sozinho quando a conexão cai, ex.: aba
      // em segundo plano). Antes, qualquer 'joined' voltava o painel
      // para 'waiting' — depois de um W.O., isso fingia uma largada que
      // nunca vem ("a largada começa em instantes", com o oponente que
      // já saiu) e o heartbeat re-registrava a sala fantasma na lista.
      // Agora o painel segue a fase real:
      // - 'waiting': espera normal (1º join ou reconnect na espera);
      // - 'finished' + lastResult: o round já foi decidido — restaura o
      //   resultado (a guarda de deduplicação ignora se já foi mostrado);
      // - 'countdown': reanexo antes da largada — larga a contagem com
      //   o startsAt do servidor (só se eu ainda não estiver correndo);
      // - 'racing': reanexo no meio da corrida — não toca na UI, a
      //   corrida continua de onde estava.
      if (payload.phase === 'waiting') {
        // Sala resetada por baixo de nós: o socket caiu, a sala esvaziou
        // e o servidor esqueceu a partida — o reconnect virou uma sala
        // nova em 'waiting'. Numa sessão que já saiu da espera (corrida
        // em andamento ou resultado já processado), isso não é uma sala
        // nova: não trocar o painel por uma espera que nunca vem. Sai da
        // sala resetada (fecha o socket, sem heartbeat) e mantém o painel
        // atual (o resultado, se houver). O servidor novo reanexa a sala
        // original em vez de resetar (tombstone), então este caminho só
        // existe com Worker antigo — defesa em profundidade.
        if (onlineActiveRef.current || onlineProcessedResultKeyRef.current !== null) {
          try { onlineClientRef.current?.close(); } catch { /* ignore */ }
          onlineClientRef.current = null;
          return;
        }
        // O servidor diz que não há oponente: confia nele, em vez de
        // mostrar o apelido guardado (obsoleto) — era isso que fazia a
        // espera travada dizer "Oponente: <quem já saiu>".
        if (!payload.opponent) onlineOpponentNicknameRef.current = null;
        onlinePanelOpenRef.current = true;
        setOnlinePanel({
          mode: 'waiting',
          // O código é exibido sempre em maiúsculas (é como ele é gerado);
          // o servidor devolve minúsculas, e sem isso a aba de quem entra
          // mostrava "sala puqg" enquanto a do criador mostrava "sala PUQG".
          roomCode: payload.room.toUpperCase(),
          opponentNickname: payload.opponent?.nickname ?? null,
          rematch: false,
          error: null,
          isPublic: onlineRoomPublicRef.current,
        });
      } else if (payload.phase === 'finished' && payload.lastResult) {
        handleOnlineRoundResult(payload.lastResult);
      } else if (payload.phase === 'countdown' && !onlineActiveRef.current) {
        handleOnlineCountdown(payload.startsAt ?? Date.now() + ONLINE_COUNTDOWN_MS);
      }
    },
    onOpponentJoined: (nickname: string) => {
      onlineOpponentNicknameRef.current = nickname;
      setOnlinePanel((prev) =>
        prev && prev.mode === 'waiting'
          ? { ...prev, opponentNickname: nickname, error: null }
          : prev,
      );
    },
    onCountdown: (startsAt: number) => {
      handleOnlineCountdown(startsAt);
    },
    onSnapshot: (slot: PlayerSlot, snapshot: RaceSnapshot) => {
      if (slot === onlineSlotRef.current) return;
      onlineInterpolatorRef.current.push(snapshot, performance.now());
    },
    onOpponentFinished: (_slot: PlayerSlot, timeMs: number | null, dnf: boolean) => {
      onlineOpponentFinishedAtRef.current = Date.now();
      setOnlineNotice(
        dnf
          ? 'Oponente desistiu — termine a corrida para confirmar a vitória.'
          : `Oponente terminou em ${formatRaceTime(timeMs ?? 0)} — termine a sua!`,
      );
    },
    onRoundResult: (result: RoundResultPayload) => { handleOnlineRoundResult(result); },
    onOpponentLeft: () => {
      onlineOpponentNicknameRef.current = null;
      setOnlinePanel((prev) =>
        prev && prev.mode === 'waiting'
          ? { ...prev, opponentNickname: null, error: 'O oponente saiu da sala.' }
          : prev,
      );
      if (onlineActiveRef.current) setOnlineNotice('Oponente saiu da corrida.');
    },
    onError: (code: string, message: string) => {
      // Entrada pela lista: a sala pode ter enchido entre o card e o
      // join — volta para a lista (atualizada) com o erro, sem mostrar
      // o lobby, para o jogador escolher outra sala. Antes de desistir,
      // tenta o join mais uma vez sozinho: no teste, a 1ª tentativa
      // falhou e a 2ª, idêntica, funcionou (transitório de conexão) —
      // mas só vale para erro transitório; sala cheia, sala não
      // encontrada e apelido inválido não adianta repetir.
      if (onlineJoinFromListRef.current) {
        const retryable = code !== 'room-full' && code !== 'room-not-found' && code !== 'bad-join';
        const retry = onlineListJoinRetryRef.current;
        if (retryable && retry && onlineListJoinRetriesRef.current < 1) {
          onlineListJoinRetriesRef.current += 1;
          if (onlineClientRef.current) {
            try { onlineClientRef.current.close(); } catch { /* ignore */ }
            onlineClientRef.current = null;
          }
          onlineSlotRef.current = null;
          onlineActiveRef.current = false;
          onlineFinishedRef.current = false;
          onlineAwaitingResultRef.current = false;
          onlineRoomPublicRef.current = false;
          onlineWaitingCreatorRef.current = false;
          // O painel continua na espera durante a nova tentativa (700 ms);
          // se ela falhar também, cai no caminho normal abaixo com o erro.
          window.setTimeout(() => {
            // O jogador pode ter saído nesse meio tempo (✕/ESC) — nesse
            // caso o retry foi limpo e não entra na sala sozinho.
            if (onlineListJoinRetryRef.current === retry) retry();
          }, 700);
          return;
        }
        onlineJoinFromListRef.current = false;
        onlineListJoinRoomRef.current = null;
        onlineListJoinRetryRef.current = null;
        if (onlineClientRef.current) {
          try { onlineClientRef.current.close(); } catch { /* ignore */ }
          onlineClientRef.current = null;
        }
        onlineSlotRef.current = null;
        onlineActiveRef.current = false;
        onlineFinishedRef.current = false;
        onlineAwaitingResultRef.current = false;
        onlineRoomPublicRef.current = false;
        onlineWaitingCreatorRef.current = false;
        onlinePanelOpenRef.current = true;
        setOnlineNotice(null);
        setOnlinePanel({ mode: 'rooms', rooms: [], loading: true, error: `${message} (${code})` });
        refreshRoomList();
        return;
      }
      const roomCode = (onlineClientRef.current?.roomCode ?? '').toUpperCase();
      if (onlineClientRef.current) {
        try { onlineClientRef.current.close(); } catch { /* ignore */ }
        onlineClientRef.current = null;
      }
      onlineSlotRef.current = null;
      onlineActiveRef.current = false;
      onlineFinishedRef.current = false;
      onlineAwaitingResultRef.current = false;
      onlineRoomPublicRef.current = false;
      onlineWaitingCreatorRef.current = false;
      if (roomHeartbeatRef.current) {
        clearInterval(roomHeartbeatRef.current);
        roomHeartbeatRef.current = null;
      }
      onlinePanelOpenRef.current = true;
      setOnlineNotice(null);
      setOnlinePanel({ mode: 'lobby', roomCode, error: `${message} (${code})` });
    },
    onConnectionLost: () => {
      setOnlineNotice('Conexão com a sala caiu — tentando reconectar…');
    },
    onReconnected: () => {
      setOnlineNotice(null);
    },
  }), [handleOnlineCountdown, handleOnlineRoundResult, refreshRoomList]);

  // knownConfig: a config da sala quando já se conhece (join pela lista —
  // o card mostra a config da sala). Sem ela, a config só aparece no
  // 'joined'; até lá o cabeçalho não mostra nenhuma config (em vez de
  // mostrar a config local do jogador como se fosse a da sala).
  // Guarda a config local de corrida do jogador (a do submenu) antes de
  // qualquer troca: a config da sala vale só para aquela sala, e ao sair
  // a local é devolvida (ver restoreLocalRaceConfig).
  const connectOnlineRoom = useCallback((mode: 'create' | 'join', roomCode: string, visibility: RoomVisibility = 'private', knownConfig?: OnlineRoomConfig) => {
    const nickname = rankingNickname.trim();
    // O código é exibido sempre em maiúsculas (é como ele é gerado);
    // a conexão normaliza para minúsculas, então a caixa não muda a sala.
    const displayRoomCode = roomCode.toUpperCase();
    if (!nickname) {
      setOnlinePanel({ mode: 'lobby', roomCode: displayRoomCode, error: 'Digite um apelido para entrar na sala.' });
      return;
    }
    if (!isOnlineConfigured()) {
      setOnlinePanel({ mode: 'lobby', roomCode: displayRoomCode, error: 'Servidor online ainda não configurado. O 1v1 só funciona depois do deploy do Worker na Cloudflare.' });
      return;
    }
    if (savedLocalRaceConfigRef.current === null) {
      savedLocalRaceConfigRef.current = {
        rounds: raceRoundTargetRef.current,
        droneEnabled: raceDroneEnabledRef.current,
        checkpointsEnabled: raceCheckpointsEnabledRef.current,
      };
    }
    if (onlineClientRef.current) {
      try { onlineClientRef.current.close(); } catch { /* ignore */ }
    }
    // Sala nova = série nova: o placar da série anterior não vaza para cá.
    onlineSeriesWinsRef.current = { me: 0, opponent: 0 };
    onlineProcessedResultKeyRef.current = null;
    // Sala pública não mostra código na espera; a privada mostra.
    // Só quem CRIA a sala espera como criador (heartbeat da lista).
    onlineRoomPublicRef.current = visibility === 'public';
    onlineWaitingCreatorRef.current = mode === 'create';
    onlinePanelOpenRef.current = true;
    setOnlinePanel({ mode: 'waiting', roomCode: displayRoomCode, opponentNickname: null, rematch: false, error: null, isPublic: visibility === 'public' });
    // Quem cria manda a config da sala junto (a do painel de corrida);
    // quem entra não manda nada e recebe a do criador no 'joined' — ou
    // já conhece pela lista (knownConfig) e mostra ela desde já.
    const roomConfig: OnlineRoomConfig | null = mode === 'create'
      ? {
          rounds: raceRoundTargetRef.current,
          droneEnabled: raceDroneEnabledRef.current,
          checkpointsEnabled: raceCheckpointsEnabledRef.current,
        }
      : knownConfig ?? null;
    if (roomConfig) {
      onlineRoomConfigRef.current = roomConfig;
      setOnlineConfig(roomConfig);
    } else {
      setOnlineConfig(null);
    }
    const client = new OnlineRaceClient(
      getMultiplayerHost(),
      roomCode,
      nickname,
      onlinePlayerIdRef.current,
      mode,
      makeOnlineHandlers(),
      roomConfig,
      visibility,
    );
    onlineClientRef.current = client;
    client.connect();
  }, [makeOnlineHandlers, rankingNickname]);

  // ── Navegador de salas: criar sala (pública ou privada). ────────────
  // Pública vai direto para a lista, sem mostrar código; privada gera o
  // código (comportamento de antes). O código existe nos dois casos —
  // é o endereço interno da sala —, só não é exibido na pública.
  const createOnlineRoom = useCallback((visibility: RoomVisibility = 'private') => {
    connectOnlineRoom('create', generateRoomCode(), visibility);
  }, [connectOnlineRoom]);

  const joinOnlineRoom = useCallback((roomCode: string) => {
    const code = roomCode.trim().toUpperCase();
    if (code.length !== 4) {
      setOnlinePanel((prev) => ({ mode: 'lobby', roomCode: code, error: 'O código da sala tem 4 letras.' }));
      return;
    }
    connectOnlineRoom('join', code);
  }, [connectOnlineRoom]);

  // ── Navegador de salas: abrir a lista de salas públicas. ────────────
  // A lista atualiza sozinha enquanto estiver aberta (ver o efeito de
  // poll abaixo); o botão Atualizar força uma busca na hora.
  const openRoomList = useCallback(() => {
    if (!rankingNickname.trim()) {
      setOnlinePanel({ mode: 'lobby', roomCode: '', error: 'Digite um apelido para entrar na sala.' });
      return;
    }
    if (!isOnlineConfigured()) {
      setOnlinePanel({ mode: 'lobby', roomCode: '', error: 'Servidor online ainda não configurado. O 1v1 só funciona depois do deploy do Worker na Cloudflare.' });
      return;
    }
    onlinePanelOpenRef.current = true;
    setOnlineNotice(null);
    setOnlinePanel({ mode: 'rooms', rooms: [], loading: true, error: null });
    refreshRoomList();
  }, [refreshRoomList, rankingNickname]);

  // ── Criar sala: pergunta se é pública ou privada antes de criar. ───
  const openVisibilityChoice = useCallback(() => {
    if (!rankingNickname.trim()) {
      setOnlinePanel({ mode: 'lobby', roomCode: '', error: 'Digite um apelido para entrar na sala.' });
      return;
    }
    if (!isOnlineConfigured()) {
      setOnlinePanel({ mode: 'lobby', roomCode: '', error: 'Servidor online ainda não configurado. O 1v1 só funciona depois do deploy do Worker na Cloudflare.' });
      return;
    }
    onlinePanelOpenRef.current = true;
    setOnlineNotice(null);
    setOnlinePanel({ mode: 'visibility', error: null });
  }, [rankingNickname]);

  // ── Navegador de salas: confirmação antes de entrar numa sala. ──────
  const confirmJoinRoom = useCallback((room: PublicRoom) => {
    onlinePanelOpenRef.current = true;
    setOnlineNotice(null);
    setOnlinePanel({ mode: 'confirm', room, error: null });
  }, []);

  // ── Navegador de salas: entrar pelo card (o código é interno — a UI
  // nunca mostra ele). Se a sala encheu nesse meio tempo, o onError
  // volta para a lista atualizada. Se o join falhar por transitório, o
  // onError tenta de novo uma vez sozinho (ver onlineListJoinRetryRef);
  // o contador só zera num clique novo do jogador, não no retry.
  const joinListedRoom = useCallback((room: PublicRoom, isRetry = false) => {
    if (!isRetry) onlineListJoinRetriesRef.current = 0;
    onlineListJoinRoomRef.current = room;
    onlineListJoinRetryRef.current = () => joinListedRoom(room, true);
    onlineJoinFromListRef.current = true;
    // Passa a config da sala: o modal de espera (se aparecer) mostra a
    // config dela, não a config local de quem entra.
    connectOnlineRoom('join', room.room, 'public', room.config);
  }, [connectOnlineRoom]);

  const startOnlineRematch = useCallback(() => {
    // Sem cliente (ex.: sala resetada após W.O. e socket fechado pela
    // guarda do 'joined'): não troca o painel para uma espera de revanche
    // que ninguém vai responder — fica no painel atual.
    if (!onlineClientRef.current) return;
    onlineClientRef.current.sendRematch();
    onlinePanelOpenRef.current = true;
    setOnlinePanel((prev) => ({
      mode: 'waiting',
      roomCode: prev && (prev.mode === 'result' || prev.mode === 'waiting') ? prev.roomCode : (onlineClientRef.current?.roomCode ?? ''),
      opponentNickname: onlineOpponentNicknameRef.current,
      rematch: true,
      error: null,
      isPublic: onlineRoomPublicRef.current,
    }));
  }, []);

  const leaveOnline = useCallback(() => {
    onlineRoomPublicRef.current = false;
    onlineWaitingCreatorRef.current = false;
    onlineJoinFromListRef.current = false;
    onlineListJoinRoomRef.current = null;
    onlineListJoinRetryRef.current = null;
    if (roomHeartbeatRef.current) {
      clearInterval(roomHeartbeatRef.current);
      roomHeartbeatRef.current = null;
    }
    const gs = gsRef.current;
    if (gs && gs.gamePhase !== 'menu') {
      // Sair no meio da corrida = desistência: o servidor dá W.O. ao oponente.
      if (onlineActiveRef.current && !onlineFinishedRef.current) {
        try { onlineClientRef.current?.sendFinish(null, true); } catch { /* ignore */ }
        onlineFinishedRef.current = true;
      }
      resetToMenu();
      return;
    }
    closeOnlinePanel();
  }, [closeOnlinePanel, resetToMenu]);

  // Fechar o painel ONLINE 1V1 (✕ ou ESC no menu) volta ao submenu de
  // corrida de onde ele veio — não ao menu principal. Na tela de
  // resultado (série encerrada) ou no meio de uma corrida, mantém o
  // comportamento atual: sair para o menu principal (e desistência, se
  // for o caso).
  const closeOnlinePanelBackToRace = useCallback(() => {
    const gs = gsRef.current;
    if (onlinePanel?.mode === 'result' || (gs && gs.gamePhase !== 'menu')) {
      void leaveOnline();
      return;
    }
    closeOnlinePanel();
  }, [closeOnlinePanel, leaveOnline, onlinePanel]);

  // Navegador de salas: enquanto eu sou o criador de uma sala PÚBLICA
  // esperando oponente, renovo o registro dela no lobby a cada 45 s —
  // senão o registro expira em 10 min e ninguém mais me encontra (minha
  // sala continua existindo, só some da lista). Para quando a espera
  // acaba (largada, saída, erro). Sala privada não está na lista, então
  // não precisa de heartbeat. NÃO dispara na espera de revanche entre
  // rounds (rematch): a sala já tem 2 jogadores e está em 'finished' —
  // o heartbeat recriaria ela na lista como "esperando jogador" (sala
  // fantasma que ninguém consegue entrar, só dá room-full). O heartbeat
  // manda a fase junto; o servidor só (re)cria o registro quando a fase
  // é 'waiting' — defesa caso um aviso se perca ou um cliente antigo
  // mande heartbeat fora da espera.
  useEffect(() => {
    if (roomHeartbeatRef.current) {
      clearInterval(roomHeartbeatRef.current);
      roomHeartbeatRef.current = null;
    }
    if (
      onlinePanel?.mode === 'waiting' &&
      !onlinePanel.rematch &&
      onlinePanel.isPublic &&
      onlineWaitingCreatorRef.current &&
      onlinePanel.roomCode
    ) {
      const roomCode = onlinePanel.roomCode;
      const config = onlineRoomConfigRef.current;
      roomHeartbeatRef.current = setInterval(() => {
        void requestQuickPlay(getMultiplayerHost(), config, { heartbeatRoom: roomCode, nickname: rankingNickname.trim(), phase: 'waiting' }).catch(() => { /* sem lobby — a sala segue valendo */ });
      }, 45_000);
    }
    return () => {
      if (roomHeartbeatRef.current) {
        clearInterval(roomHeartbeatRef.current);
        roomHeartbeatRef.current = null;
      }
    };
  }, [onlinePanel]);

  // Navegador de salas: atualiza a lista enquanto ela estiver aberta.
  useEffect(() => {
    if (onlinePanel?.mode !== 'rooms') return;
    const id = setInterval(() => { refreshRoomList(); }, 5000);
    return () => clearInterval(id);
  }, [onlinePanel?.mode, refreshRoomList]);

  // Assinatura de conteúdo de uma plataforma — inclui tudo que importa para
  // detectar "dirty" (posição/tamanho/rotação/crop/hitboxes/sprite).
  const platSignature = useCallback((p: Platform): string => {
    const boxes = (p.collisionBoxes ?? []).map(b =>
      `${b.x},${b.y},${b.w},${b.h},${b.slopeTop?.left ?? ''},${b.slopeTop?.right ?? ''}`
    ).join('|');
    return [
      p.type, p.x, p.y, p.w, p.h,
      Math.round(p.rotation ?? 0),
      p.cropLeft ?? 0, p.cropTop ?? 0, p.cropRight ?? 0, p.cropBottom ?? 0,
      p.customSpriteName ?? '',
      boxes,
    ].join('|');
  }, []);

  const platformsSignature = useCallback((platforms: Platform[]): string => {
    return platforms
      .filter(p => p.type !== 'ground')
      .map(platSignature)
      .sort()
      .join('\n');
  }, [platSignature]);

  // ── Salvamento da fase no servidor (modo próprio Vercel) ───────────────
  // No Replit o salvar ia para o Vite dev (/__editor/save-level-patch),
  // que gravava o arquivo no disco. Na Vercel o jogo é estático e esse
  // endereço não existe (405). Agora o salvar vai para a API do jogo
  // (/api/editor/level-patch), que grava o level-patch.json no repositório
  // que a Vercel publica — a Vercel faz o deploy e a mudança vai ao ar.
  // A senha do editor é pedida uma vez e guardada no navegador; sem ela
  // o auto-save silencioso não tenta salvar (o SALVAR manual pergunta).
  const EDITOR_SAVE_URL = '/api/editor/level-patch';
  const EDITOR_PASSWORD_STORAGE_KEY = 'pursuit_editor_password';
  const getEditorPassword = (allowPrompt: boolean): string | null => {
    try {
      const saved = localStorage.getItem(EDITOR_PASSWORD_STORAGE_KEY);
      if (saved) return saved;
    } catch { /* sem localStorage */ }
    if (!allowPrompt) return null;
    const typed = window.prompt('Senha do editor para salvar a fase:');
    if (!typed) return null;
    try { localStorage.setItem(EDITOR_PASSWORD_STORAGE_KEY, typed); } catch { /* ignore */ }
    return typed;
  };
  const clearEditorPassword = () => {
    try { localStorage.removeItem(EDITOR_PASSWORD_STORAGE_KEY); } catch { /* ignore */ }
  };

  // Persiste o estado atual em /api/editor/level-patch. Idempotente.
  // Retorna true em sucesso. Atualiza baseline e signature em caso positivo.
  const persistLevelPatch = useCallback(async (silent = false): Promise<boolean> => {
    if (!levelPatchLoadedRef.current) {
      // Não persistir antes do patch ter sido carregado — risco de sobrescrever
      // adições anteriores que ainda não foram aplicadas.
      return false;
    }
    if (editorSaveStatusRef.current === 'saving') return false;
    editorSaveStatusRef.current = 'saving';
    if (!silent) editorSaveStatusMessageRef.current = 'salvando...';

    const password = getEditorPassword(!silent);
    if (!password) {
      editorSaveStatusRef.current = 'error';
      editorSaveStatusMessageRef.current = silent
        ? ''
        : 'senha do editor necessária para salvar';
      editorSaveStatusUntilRef.current = Date.now() + 6000;
      return false;
    }

    const originalKeys = new Set(originalLevelPlatformsRef.current.map(platBaseKey));
    const currentPlatforms = platformsRef.current;
    const patchAdd = currentPlatforms.filter(p =>
      p.type !== 'ground' && !originalKeys.has(platBaseKey(p))
    ).map(p => {
      const clean: Platform = { ...p };
      if (clean.customSpriteDataUrl && !clean.customSpriteDataUrl.startsWith('/sprites/')) {
        delete clean.customSpriteDataUrl;
      }
      return clean;
    });
    const patchAddKeys = new Set(patchAdd.map(platBaseKey));
    const currentKeys = new Set(currentPlatforms.map(platBaseKey));
    const patchDelSet = new Set(
      originalLevelPlatformsRef.current
        .filter(p => p.type !== 'ground' && (
          !currentKeys.has(platBaseKey(p)) ||
          patchAddKeys.has(platBaseKey(p))
        ))
        .map(p => platBaseKey(p))
    );
    // Garante que apagamentos de originais rastreados em deletedPlatformKeysRef
    // (localStorage) também sejam persistidos no servidor — isso evita que o
    // original reapareça em outra sessão/máquina sem o localStorage local.
    const originalKeysSet = new Set(originalLevelPlatformsRef.current.map(platBaseKey));
    deletedPlatformKeysRef.current.forEach((k) => {
      if (originalKeysSet.has(k) && !patchAddKeys.has(k)) patchDelSet.add(k);
    });
    const patchDel = Array.from(patchDelSet);
    const levelPatch = {
      add: patchAdd,
      del: patchDel,
      checkpoints: editorCustomCheckpointsRef.current,
      password,
    };
    const sigSnapshot = platformsSignature(currentPlatforms);

    try {
      const r = await fetch(EDITOR_SAVE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(levelPatch),
      });
      if (r.ok) {
        editorSaveStatusRef.current = 'saved';
        editorSaveStatusMessageRef.current = `salvo +${patchAdd.length}/-${patchDel.length}`;
        editorSaveStatusUntilRef.current = Date.now() + 3000;
        editorBaselineKeysRef.current = new Set(currentPlatforms.map(platBaseKey));
        editorSavedSignatureRef.current = sigSnapshot;
        editorDirtyRef.current = false;
        return true;
      } else if (r.status === 401) {
        clearEditorPassword();
        editorSaveStatusRef.current = 'error';
        editorSaveStatusMessageRef.current = 'senha do editor incorreta';
        editorSaveStatusUntilRef.current = Date.now() + 6000;
        return false;
      } else if (r.status === 503) {
        editorSaveStatusRef.current = 'error';
        editorSaveStatusMessageRef.current = 'salvamento no servidor não configurado';
        editorSaveStatusUntilRef.current = Date.now() + 6000;
        return false;
      } else {
        editorSaveStatusRef.current = 'error';
        editorSaveStatusMessageRef.current = `erro ${r.status} ao salvar`;
        editorSaveStatusUntilRef.current = Date.now() + 6000;
        return false;
      }
    } catch (err) {
      editorSaveStatusRef.current = 'error';
      editorSaveStatusMessageRef.current = `erro de rede ao salvar`;
      editorSaveStatusUntilRef.current = Date.now() + 6000;
      return false;
    }
  }, [platformsSignature]);

  // Marca o editor como modificado e agenda um auto-save (debounced).
  const markEditorDirty = useCallback(() => {
    editorDirtyRef.current = true;
    if (editorSaveStatusRef.current !== 'saving') {
      editorSaveStatusRef.current = 'pending';
      editorSaveStatusMessageRef.current = 'modificado — salvando em breve...';
    }
    if (editorAutoSaveTimerRef.current !== null) {
      clearTimeout(editorAutoSaveTimerRef.current);
    }
    editorAutoSaveTimerRef.current = window.setTimeout(() => {
      editorAutoSaveTimerRef.current = null;
      persistLevelPatch(true).catch(() => { /* silencioso */ });
    }, 1500);
  }, [persistLevelPatch]);

  useEffect(() => {
    deletedPlatformKeysRef.current = loadDeletedPlatformKeys();
    const customSpritePlatforms = loadCustomSpritePlatforms();
    const originalPlatforms = generateLevel();
    originalLevelPlatformsRef.current = originalPlatforms;
    const basePlatforms = applyDeletedPlatformKeys(originalPlatforms, deletedPlatformKeysRef.current);
    customSpriteImagesRef.current = new Map();
    basePlatforms.forEach(registerCustomSpriteImage);
    customSpritePlatforms.forEach(registerCustomSpriteImage);
    platformsRef.current = markRaceStoryPhysicsBoxes([
      ...basePlatforms,
      ...customSpritePlatforms,
    ]);
    runtimeLevelSnapshotRef.current = clonePlatformSnapshot(platformsRef.current);
    gsRef.current = makeInitialState();

    // Carrega level-patch.json do servidor e aplica as mudanças salvas.
    // Sinaliza levelPatchLoadedRef ao final (sucesso OU falha) para liberar
    // a entrada no editor e o auto-save.
    const finishPatchLoad = () => {
      levelPatchLoadedRef.current = true;
      editorSavedSignatureRef.current = platformsSignature(platformsRef.current);
      editorSaveStatusRef.current = 'saved';
      editorDirtyRef.current = false;
    };
    fetch('/level-patch.json?_=' + Date.now())
      .then(r => r.ok ? r.json() : null)
      .then((patch: { add?: Platform[]; del?: string[]; checkpoints?: { label: string; x: number }[]; poseOverrides?: Record<string, AttachedSpriteDisplay> } | null) => {
        if (!patch) { finishPatchLoad(); return; }
        const delKeys = new Set<string>(patch.del ?? []);
        const patchedBase = originalPlatforms.filter(p =>
          isPermanentJunkyardBox(p) || !delKeys.has(platBaseKey(p))
        );
        // Dedup: ignora entradas em add cujo key já está no original (resolve
        // conflito entre código fonte atualizado e patch antigo).
        const originalKeySet = new Set(originalPlatforms.map(platBaseKey));
        const rawAddPlatforms = (patch.add ?? []) as Platform[];
        // Se um platform está explicitamente no patch.add, remove do set de deletados
        // (sobrescreve deleções antigas do localStorage para esse objeto)
        for (const p of rawAddPlatforms) {
          const k = platBaseKey(p);
          if (deletedPlatformKeysRef.current.has(k)) {
            deletedPlatformKeysRef.current.delete(k);
            saveDeletedPlatformKeys(deletedPlatformKeysRef.current);
          }
        }
        const addPlatforms = markRaceStoryPhysicsBoxes(rawAddPlatforms
          .filter(p => !originalKeySet.has(platBaseKey(p)))
          .filter(p => !deletedPlatformKeysRef.current.has(platBaseKey(p))));
        addPlatforms.forEach(registerCustomSpriteImage);
        const withDeleted = applyDeletedPlatformKeys(patchedBase, deletedPlatformKeysRef.current);
        platformsRef.current = markRaceStoryPhysicsBoxes([
          ...withDeleted,
          ...customSpritePlatforms,
          ...addPlatforms,
        ]);
        runtimeLevelSnapshotRef.current = clonePlatformSnapshot(platformsRef.current);
        if (gsRef.current) gsRef.current.platforms = clonePlatformSnapshot(runtimeLevelSnapshotRef.current);
        // Restaura checkpoints personalizados salvos
        if (patch.checkpoints && patch.checkpoints.length > 0) {
          editorCustomCheckpointsRef.current = patch.checkpoints;
        }
        // Restaura overrides de pose salvos no patch (ox, oy, dw, dh, flip)
        if (patch.poseOverrides) {
          for (const [k, val] of Object.entries(patch.poseOverrides)) {
            const pKey = k as PlayerPoseKey;
            if (pKey in poseDisplayOverridesRef.current) {
              poseDisplayOverridesRef.current[pKey] = { dw: val.dw ?? null, dh: val.dh ?? null, flip: !!val.flip, ox: val.ox ?? 0, oy: val.oy ?? 0 };
            }
          }
        }
        finishPatchLoad();
      })
      .catch(() => { /* sem patch salvo ainda */ finishPatchLoad(); });

    // Carrega uma imagem do jogador com retry: se a rede falhar, tenta de
    // novo até 3 vezes (500 ms, 1 s, 2 s) em vez de deixar o jogador como
    // retângulo a partida inteira — sem a imagem, o drawPlayer cai no
    // fallback e nunca tenta de novo. A imagem só vira a atual quando
    // carrega de verdade.
    const loadImageWithRetry = (
      url: string,
      onLoad: (img: HTMLImageElement) => void,
      attemptsLeft = 3,
      delayMs = 500,
    ): void => {
      const attempt = new Image();
      attempt.onload = () => onLoad(attempt);
      attempt.onerror = () => {
        if (attemptsLeft > 1) {
          window.setTimeout(() => loadImageWithRetry(url, onLoad, attemptsLeft - 1, delayMs * 2), delayMs);
        }
        // Sem mais tentativas: o fallback de retângulo continua valendo.
      };
      attempt.src = url;
    };

    // Load sprite images
    loadImageWithRetry(spriteUrl, (img) => { spriteImgRef.current = img; });

    loadImageWithRetry(runSheetUrl, (img) => { runSheetImgRef.current = img; });

    loadImageWithRetry(idleUrl, (img) => { idleImgRef.current = img; });

    loadImageWithRetry(jayRunSheetUrl, (img) => { jayRunSheetImgRef.current = img; });
    loadImageWithRetry(jayIdleUrl, (img) => { jayIdleImgRef.current = img; });
    loadImageWithRetry(jayCrouchUrl, (img) => { jayCrouchImgRef.current = img; });
    loadImageWithRetry(jayJumpSheetUrl, (img) => { jayJumpSheetImgRef.current = img; });
    loadImageWithRetry(jayRollSheetUrl, (img) => { jayRollSheetImgRef.current = img; });
    loadImageWithRetry(jayClimbSheetUrl, (img) => { jayClimbSheetImgRef.current = img; });
    loadImageWithRetry(coverPneusUrl, (img) => { coverPneusImgRef.current = img; });
    loadImageWithRetry(coverLixeiraUrl, (img) => { coverLixeiraImgRef.current = img; });
    loadImageWithRetry(coverCacambaUrl, (img) => { coverCacambaImgRef.current = img; });
    loadImageWithRetry(coverMuretaUrl, (img) => { coverMuretaImgRef.current = img; });
    loadImageWithRetry(coverMuretaLargaUrl, (img) => { coverMuretaLargaImgRef.current = img; });
    loadImageWithRetry(coverBlocoUrl, (img) => { coverBlocoImgRef.current = img; });
    loadImageWithRetry(coverCaixaUrl, (img) => { coverCaixaImgRef.current = img; });
    loadImageWithRetry(guardWalkSheetUrl, (img) => { guardWalkSheetImgRef.current = img; });
    loadImageWithRetry(manCoatSheetUrl, (img) => { manCoatSheetImgRef.current = img; });
    loadImageWithRetry(guardDownSheetUrl, (img) => { guardDownSheetImgRef.current = img; });
    loadImageWithRetry(jayActionSheetUrl, (img) => { jayActionSheetImgRef.current = img; });
    loadImageWithRetry(guardKillSheetUrl, (img) => { guardKillSheetImgRef.current = img; });
    loadImageWithRetry(jayShootSheetUrl, (img) => { jayShootSheetImgRef.current = img; });
    loadImageWithRetry(jayRunShootSheetUrl, (img) => { jayRunShootSheetImgRef.current = img; });
    loadImageWithRetry(jayAimUpUrl, (img) => { jayAimUpImgRef.current = img; });
    loadImageWithRetry(jayAimDiagUrl, (img) => { jayAimDiagImgRef.current = img; });
    loadImageWithRetry(jayCrouchShootUrl, (img) => { jayCrouchShootImgRef.current = img; });
    loadImageWithRetry(jayJumpShootUrl, (img) => { jayJumpShootImgRef.current = img; });
    loadImageWithRetry(jayJumpUpUrl, (img) => { jayJumpUpImgRef.current = img; });
    loadImageWithRetry(jayJumpDownUrl, (img) => { jayJumpDownImgRef.current = img; });
    loadImageWithRetry(palitoIdleUrl, (img) => { palitoIdleImgRef.current = img; });
    loadImageWithRetry(palitoRunSheetUrl, (img) => { palitoRunSheetImgRef.current = img; });
    loadImageWithRetry(palitoCrouchUrl, (img) => { palitoCrouchImgRef.current = img; });
    loadImageWithRetry(palitoAimUrl, (img) => { palitoAimImgRef.current = img; });
    loadImageWithRetry(palitoProneUrl, (img) => { palitoProneImgRef.current = img; });
    loadImageWithRetry(palitoCrawlSheetUrl, (img) => { palitoCrawlSheetImgRef.current = img; });
    loadImageWithRetry(palitoDownUrl, (img) => { palitoDownImgRef.current = img; });
    loadImageWithRetry(capanga1IdleUrl, (img) => { capanga1IdleImgRef.current = img; });
    loadImageWithRetry(capangamIdleUrl, (img) => { capangamIdleImgRef.current = img; });
    loadImageWithRetry(capangapIdleUrl, (img) => { capangapIdleImgRef.current = img; });
    loadImageWithRetry(capanga1RunSheetUrl, (img) => { capanga1RunSheetImgRef.current = img; });
    loadImageWithRetry(capangamRunSheetUrl, (img) => { capangamRunSheetImgRef.current = img; });
    loadImageWithRetry(capangapRunSheetUrl, (img) => { capangapRunSheetImgRef.current = img; });
    loadImageWithRetry(capanga1CrouchUrl, (img) => { capanga1CrouchImgRef.current = img; });
    loadImageWithRetry(capangamCrouchUrl, (img) => { capangamCrouchImgRef.current = img; });
    loadImageWithRetry(capangapCrouchUrl, (img) => { capangapCrouchImgRef.current = img; });
    loadImageWithRetry(capanga1AimUrl, (img) => { capanga1AimImgRef.current = img; });
    loadImageWithRetry(capangamAimUrl, (img) => { capangamAimImgRef.current = img; });
    loadImageWithRetry(capangapAimUrl, (img) => { capangapAimImgRef.current = img; });
    loadImageWithRetry(capanga1DownUrl, (img) => { capanga1DownImgRef.current = img; });
    loadImageWithRetry(capanga1JumpSheetUrl, (img) => { capanga1JumpSheetImgRef.current = img; });
    loadImageWithRetry(capanga1ThrowSheetUrl, (img) => { capanga1ThrowSheetImgRef.current = img; });
    loadImageWithRetry(capanga1KnifeSheetUrl, (img) => { capanga1KnifeSheetImgRef.current = img; });
    loadImageWithRetry(capanga1AimDownUrl, (img) => { capanga1AimDownImgRef.current = img; });
    loadImageWithRetry(capanga1JumpDownSheetUrl, (img) => { capanga1JumpDownSheetImgRef.current = img; });
    loadImageWithRetry(capangapJumpSheetUrl, (img) => { capangapJumpSheetImgRef.current = img; });
    loadImageWithRetry(capangapThrowSheetUrl, (img) => { capangapThrowSheetImgRef.current = img; });
    loadImageWithRetry(capangapKnifeSheetUrl, (img) => { capangapKnifeSheetImgRef.current = img; });
    loadImageWithRetry(capangapAimDownUrl, (img) => { capangapAimDownImgRef.current = img; });
    loadImageWithRetry(capangapJumpDownSheetUrl, (img) => { capangapJumpDownSheetImgRef.current = img; });
    loadImageWithRetry(capangamJumpSheetUrl, (img) => { capangamJumpSheetImgRef.current = img; });
    loadImageWithRetry(capangamThrowSheetUrl, (img) => { capangamThrowSheetImgRef.current = img; });
    loadImageWithRetry(capangamKnifeSheetUrl, (img) => { capangamKnifeSheetImgRef.current = img; });
    loadImageWithRetry(capangamAimDownUrl, (img) => { capangamAimDownImgRef.current = img; });
    loadImageWithRetry(capangamJumpDownSheetUrl, (img) => { capangamJumpDownSheetImgRef.current = img; });
    loadImageWithRetry(torreEstruturaUrl, (img) => { torreEstruturaImgRef.current = img; });
    loadImageWithRetry(torreCaixaUrl, (img) => { torreCaixaImgRef.current = img; });
    loadImageWithRetry(carroAbandonadoFase1Url, (img) => { carroAbandonadoFase1ImgRef.current = img; });
    loadImageWithRetry(capangamDownUrl, (img) => { capangamDownImgRef.current = img; });
    loadImageWithRetry(capangapDownUrl, (img) => { capangapDownImgRef.current = img; });
    loadImageWithRetry(denteIdleUrl, (img) => { denteIdleImgRef.current = img; });
    loadImageWithRetry(denteWalkSheetUrl, (img) => { denteWalkSheetImgRef.current = img; });
    loadImageWithRetry(denteCrouchUrl, (img) => { denteCrouchImgRef.current = img; });
    loadImageWithRetry(denteAimUrl, (img) => { denteAimImgRef.current = img; });
    loadImageWithRetry(denteDownUrl, (img) => { denteDownImgRef.current = img; });
    loadImageWithRetry(denteWalkSheetV2Url, (img) => { denteWalkSheetV2ImgRef.current = img; });
    loadImageWithRetry(pilarEscombroDenteUrl, (img) => { pilarEscombroDenteImgRef.current = img; });
    loadImageWithRetry(prataAimSheetUrl, (img) => { prataAimSheetImgRef.current = img; });
    loadImageWithRetry(prataHitSheetUrl, (img) => { prataHitSheetImgRef.current = img; });
    loadImageWithRetry(denteShootSheetUrl, (img) => { denteShootSheetImgRef.current = img; });
    loadImageWithRetry(denteHitSheetUrl, (img) => { denteHitSheetImgRef.current = img; });
    loadImageWithRetry(denteFallSheetUrl, (img) => { denteFallSheetImgRef.current = img; });
    loadImageWithRetry(jayThrowSheetUrl, (img) => { jayThrowSheetImgRef.current = img; });
    loadImageWithRetry(jayKnifeAimUrl, (img) => { jayKnifeAimImgRef.current = img; });
    loadImageWithRetry(jayKnifeRunUrl, (img) => { jayKnifeRunImgRef.current = img; });
    loadImageWithRetry(jayKnifeAimUpUrl, (img) => { jayKnifeAimUpImgRef.current = img; });
    loadImageWithRetry(jayKnifeAimDiagUrl, (img) => { jayKnifeAimDiagImgRef.current = img; });
    loadImageWithRetry(jayKnifeCrouchUrl, (img) => { jayKnifeCrouchImgRef.current = img; });
    loadImageWithRetry(jayKnifeJumpUrl, (img) => { jayKnifeJumpImgRef.current = img; });
    loadImageWithRetry(jayKnifeJumpUpUrl, (img) => { jayKnifeJumpUpImgRef.current = img; });
    loadImageWithRetry(jayKnifeJumpDownUrl, (img) => { jayKnifeJumpDownImgRef.current = img; });
    loadImageWithRetry(jayKnifeClimbUrl, (img) => { jayKnifeClimbImgRef.current = img; });
    loadImageWithRetry(jayReloadSheetUrl, (img) => { jayReloadSheetImgRef.current = img; });
    loadImageWithRetry(jayReloadCrouchSheetUrl, (img) => { jayReloadCrouchSheetImgRef.current = img; });
    loadImageWithRetry(jayShotgunSheetUrl, (img) => { jayShotgunSheetImgRef.current = img; });
    loadImageWithRetry(jayShotgunCrouchSheetUrl, (img) => { jayShotgunCrouchSheetImgRef.current = img; });
    loadImageWithRetry(jayShotgunRunSheetUrl, (img) => { jayShotgunRunSheetImgRef.current = img; });
    loadImageWithRetry(jayShotgunAimUpSheetUrl, (img) => { jayShotgunAimUpSheetImgRef.current = img; });
    loadImageWithRetry(jayShotgunJumpSheetUrl, (img) => { jayShotgunJumpSheetImgRef.current = img; });
    loadImageWithRetry(jayShotgunRollSheetUrl, (img) => { jayShotgunRollSheetImgRef.current = img; });
    loadImageWithRetry(jayShotgunClimbSheetUrl, (img) => { jayShotgunClimbSheetImgRef.current = img; });
    loadImageWithRetry(jaySmgSheetUrl, (img) => { jaySmgSheetImgRef.current = img; });
    loadImageWithRetry(jaySmgCrouchSheetUrl, (img) => { jaySmgCrouchSheetImgRef.current = img; });
    loadImageWithRetry(jaySmgRunSheetUrl, (img) => { jaySmgRunSheetImgRef.current = img; });
    loadImageWithRetry(jaySmgAimUpSheetUrl, (img) => { jaySmgAimUpSheetImgRef.current = img; });
    loadImageWithRetry(jaySmgAimDiagSheetUrl, (img) => { jaySmgAimDiagSheetImgRef.current = img; });
    loadImageWithRetry(jaySmgJumpSheetUrl, (img) => { jaySmgJumpSheetImgRef.current = img; });
    loadImageWithRetry(jaySmgRollSheetUrl, (img) => { jaySmgRollSheetImgRef.current = img; });
    loadImageWithRetry(jaySmgClimbSheetUrl, (img) => { jaySmgClimbSheetImgRef.current = img; });
    loadImageWithRetry(palitoReloadSheetUrl, (img) => { palitoReloadSheetImgRef.current = img; });
    loadImageWithRetry(palitoReloadProneSheetUrl, (img) => { palitoReloadProneSheetImgRef.current = img; });
    loadImageWithRetry(sniperInimigoSheetUrl, (img) => { sniperInimigoSheetImgRef.current = img; });
    loadImageWithRetry(jayClimbLadderSheetUrl, (img) => { jayClimbLadderSheetImgRef.current = img; });
    loadImageWithRetry(palitoClimbLadderSheetUrl, (img) => { palitoClimbLadderSheetImgRef.current = img; });
    loadImageWithRetry(palitoCrateClimbSheetUrl, (img) => { palitoCrateClimbSheetImgRef.current = img; });

    loadImageWithRetry(rollSheetUrl, (img) => { rollSheetImgRef.current = img; });

    loadImageWithRetry(jumpSheetUrl, (jumpImg) => {
      // erodeEdge=true suaviza bordas; removeGlobalWhite=true remove branco interno (ex: entre as pernas)
      jumpSheetImgRef.current = stripWhiteBackground(jumpImg, true, true);
    });

    const diveImg = new Image();
    diveImg.onload = () => {
      // erodeEdge=true suaviza as bordas do mergulho
      diveSheetImgRef.current = stripWhiteBackground(diveImg, true, true, 1.0);
    };
    diveImg.src = diveJumpSheetUrl;

    const wallRunImg = new Image();
    wallRunImg.onload = () => {
      wallRunSheetImgRef.current = stripBlackBackground(wallRunImg);
    };
    wallRunImg.src = wallRunSheetUrl;

    const mortalImg = new Image();
    mortalImg.onload = () => {
      mortalSheetImgRef.current = stripBlackAndWhiteBackground(mortalImg);
    };
    mortalImg.src = mortalSheetUrl;

    const subidaImg = new Image();
    subidaImg.onload = () => {
      subidaSheetImgRef.current = stripBlackAndWhiteBackground(subidaImg);
    };
    subidaImg.src = subidaSheetUrl;

    const sideFlipImg = new Image();
    sideFlipImg.onload = () => {
      // Testa se o PNG já tem transparência nativa antes de aplicar stripping
      const testCanvas = document.createElement('canvas');
      testCanvas.width = 1;
      testCanvas.height = 1;
      const testCtx = testCanvas.getContext('2d')!;
      // Pegar pixel no canto — se for preto e alpha=0 o PNG já tem transparência
      testCtx.drawImage(sideFlipImg, 0, 0, 1, 1);
      const pixel = testCtx.getImageData(0, 0, 1, 1).data;
      const hasNativeAlpha = pixel[3] < 128;
      if (hasNativeAlpha) {
        sideFlipSheetImgRef.current = sideFlipImg;
      } else {
        const stripped = stripPureBlackBackground(sideFlipImg);
        // Espera a decodificação do data URL antes de atribuir
        if (stripped.complete && stripped.naturalWidth > 0) {
          sideFlipSheetImgRef.current = stripped;
        } else {
          stripped.onload = () => { sideFlipSheetImgRef.current = stripped; };
        }
      }
    };
    sideFlipImg.src = sideFlipSheetUrl;

    const ladderImg = new Image();
    ladderImg.onload = () => {
      ladderClimbImgRef.current = stripWhiteBackground(ladderImg);
    };
    ladderImg.src = ladderClimbUrl;

    const ladderDownImg = new Image();
    ladderDownImg.onload = () => {
      ladderDescendImgRef.current = stripWhiteBackground(ladderDownImg);
    };
    ladderDownImg.src = ladderDescendUrl;

    const kongVaultStartImg = new Image();
    kongVaultStartImg.onload = () => {
      kongVaultStartImgRef.current = kongVaultStartImg;
    };
    kongVaultStartImg.src = kongVaultStartUrl;

    const kongVaultAirImg = new Image();
    kongVaultAirImg.onload = () => {
      kongVaultAirImgRef.current = kongVaultAirImg;
    };
    kongVaultAirImg.src = kongVaultAirUrl;

    const feFloorImg = new Image();
    feFloorImg.onload = () => {
      fireEscapeFloorImgRef.current = feFloorImg;
    };
    feFloorImg.src = fireEscapeFloorUrl;


    const carroImg = new Image();
    carroImg.onload = () => {
      const stripped = stripPureBlackExact(carroImg);
      if (stripped.complete && stripped.naturalWidth > 0) {
        carroImgRef.current = stripped;
      } else {
        stripped.onload = () => { carroImgRef.current = stripped; };
      }
    };
    carroImg.src = '/carro.webp';

    const standingTireImg = new Image();
    standingTireImg.onload = () => {
      const stripped = stripWhiteBackground(standingTireImg, false, true);
      standingTireImgRef.current = stripped;
      stripped.onload = () => { standingTireImgRef.current = stripped; };
    };
    standingTireImg.src = standingTireUrl;

    const rollingTireImg = new Image();
    rollingTireImg.onload = () => {
      const stripped = stripWhiteBackground(rollingTireImg, false, true);
      rollingTireImgRef.current = stripped;
      stripped.onload = () => { rollingTireImgRef.current = stripped; };
    };
    rollingTireImg.src = rollingTireUrl;

    const dogImg = new Image();
    dogImg.onload = () => {
      const stripped = stripWhiteBackground(dogImg);
      if (stripped.complete && stripped.naturalWidth > 0) {
        dogSheetImgRef.current = stripped;
      } else {
        stripped.onload = () => { dogSheetImgRef.current = stripped; };
      }
    };
    dogImg.src = dogSheetUrl;

    const dogIdleImg = new Image();
    dogIdleImg.onload = () => {
      const stripped = stripWhiteBackground(dogIdleImg);
      if (stripped.complete && stripped.naturalWidth > 0) {
        dogIdleImgRef.current = stripped;
      } else {
        stripped.onload = () => { dogIdleImgRef.current = stripped; };
      }
    };
    dogIdleImg.src = dogIdleUrl;

    const bystander1Img = new Image();
    bystander1Img.onload = () => {
      const stripped = stripWhiteBackground(bystander1Img, true);
      if (stripped.complete && stripped.naturalWidth > 0) {
        bystander1ImgRef.current = stripped;
      } else {
        stripped.onload = () => { bystander1ImgRef.current = stripped; };
      }
    };
    bystander1Img.src = bystander1Url;

    const bystander2Img = new Image();
    bystander2Img.onload = () => {
      const stripped = stripWhiteBackground(bystander2Img, true);
      if (stripped.complete && stripped.naturalWidth > 0) {
        bystander2ImgRef.current = stripped;
      } else {
        stripped.onload = () => { bystander2ImgRef.current = stripped; };
      }
    };
    bystander2Img.src = bystander2Url;

    const bystander3Img = new Image();
    bystander3Img.onload = () => {
      const stripped = stripWhiteBackground(bystander3Img);
      if (stripped.complete && stripped.naturalWidth > 0) {
        bystander3ImgRef.current = stripped;
      } else {
        stripped.onload = () => { bystander3ImgRef.current = stripped; };
      }
    };
    bystander3Img.src = bystander3Url;

    const bystander4Img = new Image();
    bystander4Img.onload = () => {
      const stripped = stripWhiteBackground(bystander4Img);
      if (stripped.complete && stripped.naturalWidth > 0) {
        bystander4ImgRef.current = stripped;
      } else {
        stripped.onload = () => { bystander4ImgRef.current = stripped; };
      }
    };
    bystander4Img.src = bystander4Url;

    const npcHitImg = new Image();
    npcHitImg.onload = () => {
      const stripped = stripWhiteBackground(npcHitImg);
      if (stripped.complete && stripped.naturalWidth > 0) {
        npcHitImgRef.current = stripped;
      } else {
        stripped.onload = () => { npcHitImgRef.current = stripped; };
      }
    };
    npcHitImg.src = npcHitUrl;

    const onKey = (e: KeyboardEvent, down: boolean) => {
      // Inicia trilha do menu (chiptune) na primeira interação do usuário
      if (down && gsRef.current?.gamePhase === 'menu') {
        if (!menuMutedRef.current) {
          setMusicType(menuMusicType());
          startBeat();
        }
      }
      // Tecla M — toggle mute da música do menu
      if (down && e.code === 'KeyM' && gsRef.current?.gamePhase === 'menu') {
        menuMutedRef.current = !menuMutedRef.current;
        setMenuMutedUi(menuMutedRef.current);
        try { localStorage.setItem('pursuit_menu_muted', menuMutedRef.current ? '1' : '0'); } catch (_) {}
        if (menuMutedRef.current) {
          stopBeat();
        } else {
          setMusicType(menuMusicType());
          startBeat();
        }
      }
      if (down && gsRef.current?.gamePhase === 'editor' && editorCollisionModeRef.current) {
        const step = e.shiftKey ? 5 : 1;
        if (e.code === 'ArrowLeft' && nudgeEditorSelectedHitbox(-step, 0)) { e.preventDefault(); return; }
        if (e.code === 'ArrowRight' && nudgeEditorSelectedHitbox(step, 0)) { e.preventDefault(); return; }
        if (e.code === 'ArrowUp' && nudgeEditorSelectedHitbox(0, -step)) { e.preventDefault(); return; }
        if (e.code === 'ArrowDown' && nudgeEditorSelectedHitbox(0, step)) { e.preventDefault(); return; }
      }
      // ── Nudge do sprite de pose selecionado com setas ──
      if (down && gsRef.current?.gamePhase === 'editor' && !editorCollisionModeRef.current && !editorDragRef.current) {
        const poseKey = editorAttachedSpriteSelectedRef.current;
        if (poseKey && (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
          const step = e.shiftKey ? 10 : 1;
          const cur = poseDisplayOverridesRef.current[poseKey];
          let ox = cur.ox ?? 0;
          let oy = cur.oy ?? 0;
          if (e.code === 'ArrowLeft')  ox -= step;
          if (e.code === 'ArrowRight') ox += step;
          if (e.code === 'ArrowUp')    oy -= step;
          if (e.code === 'ArrowDown')  oy += step;
          ox = Math.round(ox);
          oy = Math.round(oy);
          poseDisplayOverridesRef.current[poseKey] = { ...cur, ox, oy };
          savePoseOverridesToPatch();
          editorCopiedMsgRef.current = { text: `↑↓←→ ${PLAYER_POSE_LABELS[poseKey]}  ox:${ox}  oy:${oy}`, until: Date.now() + 1500 };
          e.preventDefault();
          return;
        }
      }
      // ── Nudge do objeto selecionado com setas (modo normal, sem drag ativo) ──
      if (down && gsRef.current?.gamePhase === 'editor' && !editorCollisionModeRef.current && !editorDragRef.current) {
        const selIdx = editorSelectedIdxRef.current;
        if (selIdx >= 0 && (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
          const p = platformsRef.current[selIdx];
          if (p && p.type !== 'ground') {
            const step = e.shiftKey ? 10 : 1;
            pushEditorHistory();
            if (e.code === 'ArrowUp')    p.y -= step;
            if (e.code === 'ArrowDown')  p.y = Math.min(EDITOR_GROUND_Y - 1, p.y + step);
            if (e.code === 'ArrowLeft')  p.x = Math.max(0, p.x - step);
            if (e.code === 'ArrowRight') p.x += step;
            // Mover grupo selecionado junto
            editorSelectedIndicesRef.current.forEach(i => {
              if (i === selIdx) return;
              const gp = platformsRef.current[i];
              if (!gp || gp.type === 'ground') return;
              if (e.code === 'ArrowUp')    gp.y -= step;
              if (e.code === 'ArrowDown')  gp.y = Math.min(EDITOR_GROUND_Y - 1, gp.y + step);
              if (e.code === 'ArrowLeft')  gp.x = Math.max(0, gp.x - step);
              if (e.code === 'ArrowRight') gp.x += step;
            });
            copyPlatText(platCoordText(p), `↑↓←→ MOVER (shift=10px)`);
            e.preventDefault();
            return;
          }
        }
      }
      const k = keysRef.current;
      if (down && gsRef.current?.gamePhase === 'editor') {
        const digitMatch = /^Digit([0-9])$/.exec(e.code);
        if (digitMatch) {
          const checkpoints = getEditorCheckpoints();
          const digit = Number(digitMatch[1]);
          const checkpointIndex = digit === 0 ? 9 : digit - 1;
          if (checkpointIndex >= 0 && checkpointIndex < checkpoints.length) {
            editorCheckpointIdxRef.current = checkpointIndex;
            editorCamXRef.current = Math.max(0, checkpoints[checkpointIndex].x - CANVAS_W / 2);
            editorCopiedMsgRef.current = {
              text: `✓ ${checkpoints[checkpointIndex].label} ATIVO — x:${checkpoints[checkpointIndex].x}`,
              until: Date.now() + 1600,
            };
            e.preventDefault();
            return;
          }
        }
        // Usa e.key para compatibilidade com ABNT2 e outros layouts de teclado
        if (e.key === '/') {
          editorRealStoryJustPressed.current = true;
          e.preventDefault();
          return;
        }
      }
      switch (e.code) {
        case 'ArrowLeft':
          k.left = down; kbKeysRef.current.left = down;
          if (down) raceLeftJustPressed.current = true;
          break;
        case 'ArrowRight':
          k.right = down; kbKeysRef.current.right = down;
          if (down) raceRightJustPressed.current = true;
          break;
        case 'KeyA': k.left = down; kbKeysRef.current.left = down; break;
        case 'KeyD': k.right = down; kbKeysRef.current.right = down; break;
        case 'ArrowUp':   case 'KeyW':
          k.up = down; kbKeysRef.current.up = down;
          if (down) {
            lastJumpPressTime.current = performance.now();
            pauseUpJustPressed.current = true;
          }
          break;
        case 'ArrowDown': case 'KeyS':
          if (e.code === 'KeyS' && down && gsRef.current?.gamePhase === 'editor' && editorCollisionModeRef.current) {
            const p = platformsRef.current[editorSelectedIdxRef.current];
            if (p) {
              pushEditorHistory();
              const box = ensurePlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
              if (box.slopeTop) {
                delete box.slopeTop;
                copyPlatText(platCoordText(p), '✓ SLOPE REMOVIDO DA HITBOX');
              } else {
                box.slopeTop = { left: box.h, right: 0 };
                copyPlatText(platCoordText(p), '✓ SLOPE ADICIONADO — arraste os losangos laranja');
              }
            }
            e.preventDefault();
            break;
          }
          k.down = down; kbKeysRef.current.down = down;
          if (down) {
            lastDownPressTime.current = performance.now();
            pauseDownJustPressed.current = true;
          }
          break;
        case 'Space':
          k.space = down; kbKeysRef.current.space = down;
          if (down) {
            spaceJustPressed.current = true;
            lastJumpPressTime.current = performance.now();
          }
          break;
        case 'ShiftLeft': case 'ShiftRight': k.shift = down; break;
        case 'KeyZ': k.z = down; kbKeysRef.current.z = down; if (down) zJustPressed.current = true; break;
        case 'KeyG': if (down) gJustPressed.current = true; break;
        case 'KeyR': if (down) rJustPressed.current = true; break;
        case 'KeyC': k.c = down; kbKeysRef.current.c = down; break; // Fase 3: C atira
        case 'KeyX': if (down && !e.repeat) swapJustPressedRef.current = true; break; // Fase 3: X troca
        case 'KeyF': if (down && !e.repeat) knifeJustPressedRef.current = true; break; // Fase 3: F joga a faca da Jay
        case 'ControlLeft': case 'ControlRight': case 'Tab':
          if (down) editorSpawnJustPressed.current = true;
          break;
        case 'KeyE':
          if (down) editorJustPressed.current = true;
          break;
        case 'KeyO':
          if (down) optionsJustPressed.current = true;
          break;
        case 'KeyT':
          if (down) trainingJustPressed.current = true;
          break;
        case 'Delete':
          if (down && gsRef.current?.gamePhase === 'editor') {
            // Ctrl+Delete ou Delete sem Ctrl: remove selecionado; sem Ctrl also deletes checkpoint
            const _eDelCp = editorCustomCheckpointsRef.current;
            const _eDelIdx = editorCheckpointIdxRef.current;
            if (_eDelIdx >= 0 && _eDelIdx < _eDelCp.length) {
              // Há checkpoint selecionado → confirmar exclusão (mesmo comportamento do Backspace)
              const _pending = editorCheckpointDeleteConfirmRef.current;
              if (!_pending || _pending.idx !== _eDelIdx || _pending.until < Date.now()) {
                editorCheckpointDeleteConfirmRef.current = { idx: _eDelIdx, until: Date.now() + 3000 };
                editorCopiedMsgRef.current = {
                  text: `⚠ Aperte de novo para excluir ${_eDelCp[_eDelIdx].label}`,
                  until: Date.now() + 3000,
                };
              } else {
                // Segunda pressão dentro do prazo → confirma exclusão
                editorDeleteBoxJustPressed.current = true;
              }
            } else {
              editorDeleteBoxJustPressed.current = true;
            }
            e.preventDefault();
          }
          break;
        case 'Period':
        case 'Numpad6':
          if (down && gsRef.current?.gamePhase === 'editor') {
            const checkpoints = getEditorCheckpoints();
            const next = Math.min(editorCheckpointIdxRef.current + 1, checkpoints.length - 1);
            editorCheckpointIdxRef.current = next;
            editorCamXRef.current = Math.max(0, checkpoints[next].x - CANVAS_W / 2);
          }
          break;
        case 'Comma':
        case 'Numpad4':
          if (down && gsRef.current?.gamePhase === 'editor') {
            const checkpoints = getEditorCheckpoints();
            const prev = Math.max(editorCheckpointIdxRef.current - 1, 0);
            editorCheckpointIdxRef.current = prev;
            editorCamXRef.current = Math.max(0, checkpoints[prev].x - CANVAS_W / 2);
          }
          break;
        case 'Slash':
          if (down && gsRef.current?.gamePhase === 'editor') {
            editorRealStoryJustPressed.current = true;
            e.preventDefault();
          }
          break;
        case 'Backspace':
        case 'Minus':
        case 'NumpadSubtract':
          if (down && gsRef.current?.gamePhase === 'editor') {
            const idx = editorCheckpointIdxRef.current;
            const cps = editorCustomCheckpointsRef.current;
            if (idx < 0 || idx >= cps.length) {
              editorCopiedMsgRef.current = {
                text: '⚠ Selecione um CP antes de excluir',
                until: Date.now() + 2500,
              };
              break;
            }
            const pending = editorCheckpointDeleteConfirmRef.current;
            if (!pending || pending.idx !== idx || pending.until < Date.now()) {
              editorCheckpointDeleteConfirmRef.current = { idx, until: Date.now() + 3000 };
              editorCopiedMsgRef.current = {
                text: `⚠ Aperte de novo para excluir ${cps[idx].label}`,
                until: Date.now() + 3000,
              };
              e.preventDefault();
              break;
            }
            editorCheckpointDeleteConfirmRef.current = null;
            const removedLabel = cps[idx].label;
            const merged = cps.filter((_, i) => i !== idx);
            merged.forEach((cp, i) => { cp.label = `CP${i + 1}`; });
            editorCustomCheckpointsRef.current = merged;
            editorCheckpointIdxRef.current = -1;
            fetch('/__editor/save-level-patch', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ checkpoints: editorCustomCheckpointsRef.current }),
            }).then(() => {
              editorCopiedMsgRef.current = {
                text: `✓ ${removedLabel} REMOVIDO (restaram ${merged.length})`,
                until: Date.now() + 3000,
              };
            }).catch(() => {
              editorCopiedMsgRef.current = {
                text: `⚠ ${removedLabel} removido localmente (erro ao salvar)`,
                until: Date.now() + 3000,
              };
            });
            e.preventDefault();
          }
          break;
        case 'Enter':
          if (down) enterJustPressed.current = true;
          break;
        case 'Escape':
          if (down) escJustPressed.current = true;
          break;
      }
      // Prevent scroll on space/arrows
      if (['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ControlLeft','ControlRight','Tab'].includes(e.code)) {
        e.preventDefault();
      }
    };

    // Não deixa as teclas do jogo agirem enquanto o jogador digita num
    // campo (ex.: o apelido do ranking): o espaço reiniciaria a corrida.
    const isTypingInField = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
    };
    const kd = (e: KeyboardEvent) => {
      fase3WindowBlurredRef.current = false; // já interagindo: clique atira
      // Escape atravessa mesmo digitando num campo (apelido/código):
      // é a tecla de voltar/fechar o painel.
      if (isTypingInField(e) && e.code !== 'Escape') return;
      if (e.code === 'Escape' && isTypingInField(e)) (e.target as HTMLElement).blur();
      initAudio(); onKey(e, true);
    };
    const ku = (e: KeyboardEvent) => { if (isTypingInField(e)) return; onKey(e, false); };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    // Perder o foco (trocar de aba/app na TV) não pode deixar tecla nem
    // botão do controle grudado: solta tudo; o que continuar segurado no
    // controle só volta a agir depois de solto.
    const onBlur = () => {
      const k = keysRef.current;
      k.left = false; k.right = false; k.up = false; k.down = false;
      k.space = false; k.shift = false; k.z = false; k.c = false; k.dive = false;
      fase3MouseHeldRef.current = false; // solta o gatilho do mouse
      fase3WindowBlurredRef.current = true; // 1º clique de volta só foca
      kbKeysRef.current = emptyPadKeys();
      padKeysRef.current = emptyPadKeys();
      padInputRef.current.latch();
    };
    window.addEventListener('blur', onBlur);

    const EDITOR_GROUND_Y = 410;
    const HANDLE_R = 8; // px hit radius for handles

    const platCoordText = (p: Platform) => {
      const gy = Math.round(p.y - EDITOR_GROUND_Y);
      const crop = (p.cropLeft || p.cropTop || p.cropRight || p.cropBottom)
        ? `  crop:${Math.round(p.cropLeft ?? 0)},${Math.round(p.cropTop ?? 0)},${Math.round(p.cropRight ?? 0)},${Math.round(p.cropBottom ?? 0)}`
        : '';
      const rot = Math.round(p.rotation ?? 0);
      const rotText = rot !== 0 ? `  rot:${rot}°` : '';
      const imgTag = p.type === 'sprite' && p.customSpriteName ? `  img:${p.customSpriteName}` : '';
      return `x:${Math.round(p.x)}  y:GY${gy >= 0 ? '+' : ''}${gy}  w:${Math.round(p.w)}  h:${Math.round(p.h)}${rotText}  [${p.type}]${imgTag}${getPlatformCollisionSummary(p)}${crop}`;
    };

    const copyPlatText = (text: string, msg: string) => {
      const execFallback = () => {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;pointer-events:none;';
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        } catch { /* silencioso */ }
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).catch(execFallback);
      } else {
        execFallback();
      }
      editorCopiedMsgRef.current = { text: msg, until: Date.now() + 3000 };
    };

    const getEditorWorldCoords = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const scaleX = CANVAS_W / rect.width;
      const scaleY = CANVAS_H / rect.height;
      const cx = (e.clientX - rect.left) * scaleX;
      const cy = (e.clientY - rect.top) * scaleY;
      editorMouseCanvasRef.current = { x: cx, y: cy };
      return { wx: cx + editorCamXRef.current, wy: cy + editorCamYRef.current };
    };

    const hitHandle = (wx: number, wy: number, hx: number, hy: number) =>
      Math.abs(wx - hx) <= HANDLE_R && Math.abs(wy - hy) <= HANDLE_R;

    const getPlatformEditRect = (p: Platform) => {
      const cropLeft = Math.max(0, Math.min(p.cropLeft ?? 0, p.w - 6));
      const cropRight = Math.max(0, Math.min(p.cropRight ?? 0, p.w - cropLeft - 6));
      const cropTop = Math.max(0, Math.min(p.cropTop ?? 0, p.h - 6));
      const cropBottom = Math.max(0, Math.min(p.cropBottom ?? 0, p.h - cropTop - 6));
      return {
        x: p.x + cropLeft,
        y: p.y + cropTop,
        w: Math.max(6, p.w - cropLeft - cropRight),
        h: Math.max(6, p.h - cropTop - cropBottom),
      };
    };

    const snapEditorPlatform = (platform: Platform, platformIdx: number, ignoredIndices: Set<number> = new Set(), snapXOverride?: number, snapYOverride?: number) => {
      const SNAP_X = snapXOverride ?? 30;
      const UNSNAP_X = snapXOverride ? snapXOverride * 2 : 52;
      const SNAP_Y = snapYOverride ?? 40;
      const UNSNAP_Y = snapYOverride ? snapYOverride * 2 : 64;
      const PROXIMITY = 220;
      const snapState = editorSnapStateRef.current;
      const threshX = snapState.x ? UNSNAP_X : SNAP_X;
      const threshY = snapState.y ? UNSNAP_Y : SNAP_Y;
      const movingHit = getPlatformCollisionRect(platform);
      const movingVisual = { x: platform.x, y: platform.y, w: platform.w, h: platform.h };
      const movingCenterX = movingHit.x + movingHit.w / 2;
      const movingCenterY = movingHit.y + movingHit.h / 2;
      let bestDx = 0;
      let bestDy = 0;
      let bestAbsX = threshX + 1;
      let bestAbsY = threshY + 1;
      let snapWorldX: number | null = null;
      let snapWorldY: number | null = null;

      const considerX = (from: number, to: number) => {
        const delta = to - from;
        if (delta === 0) return;
        const abs = Math.abs(delta);
        if (abs <= threshX && abs < bestAbsX) {
          bestAbsX = abs;
          bestDx = delta;
          snapWorldX = to;
        }
      };

      const considerY = (from: number, to: number) => {
        const delta = to - from;
        if (delta === 0) return;
        const abs = Math.abs(delta);
        if (abs <= threshY && abs < bestAbsY) {
          bestAbsY = abs;
          bestDy = delta;
          snapWorldY = to;
        }
      };

      considerY(movingHit.y + movingHit.h, EDITOR_GROUND_Y);
      considerY(movingVisual.y + movingVisual.h, EDITOR_GROUND_Y);

      platformsRef.current.forEach((target, targetIdx) => {
        if (ignoredIndices.has(targetIdx)) return;
        if (targetIdx === platformIdx || target.type === 'ground') return;
        // Filtro de proximidade: ignora plataformas muito distantes
        const proxDx = Math.max(0, target.x > movingVisual.x + movingVisual.w ? target.x - (movingVisual.x + movingVisual.w) : movingVisual.x > target.x + target.w ? movingVisual.x - (target.x + target.w) : 0);
        const proxDy = Math.max(0, target.y > movingVisual.y + movingVisual.h ? target.y - (movingVisual.y + movingVisual.h) : movingVisual.y > target.y + target.h ? movingVisual.y - (target.y + target.h) : 0);
        if (proxDx > PROXIMITY || proxDy > PROXIMITY) return;
        const targetRects = getPlatformCollisionRects(target);
        const targetVisual = { x: target.x, y: target.y, w: target.w, h: target.h };
        const targetVisualCenterX = target.x + target.w / 2;
        const targetVisualCenterY = target.y + target.h / 2;

        considerX(movingVisual.x, targetVisual.x);
        considerX(movingVisual.x + movingVisual.w, targetVisual.x + targetVisual.w);
        considerX(movingCenterX, targetVisualCenterX);
        considerX(movingVisual.x, targetVisual.x + targetVisual.w);
        considerX(movingVisual.x + movingVisual.w, targetVisual.x);

        considerY(movingVisual.y, targetVisual.y);
        considerY(movingVisual.y + movingVisual.h, targetVisual.y + targetVisual.h);
        considerY(movingCenterY, targetVisualCenterY);
        considerY(movingVisual.y, targetVisual.y + targetVisual.h);
        considerY(movingVisual.y + movingVisual.h, targetVisual.y);

        targetRects.forEach((targetHit) => {
          const targetCenterX = targetHit.x + targetHit.w / 2;
          const targetCenterY = targetHit.y + targetHit.h / 2;

          considerX(movingHit.x, targetHit.x);
          considerX(movingHit.x + movingHit.w, targetHit.x + targetHit.w);
          considerX(movingCenterX, targetCenterX);
          considerX(movingHit.x, targetHit.x + targetHit.w);
          considerX(movingHit.x + movingHit.w, targetHit.x);

          considerY(movingHit.y, targetHit.y);
          considerY(movingHit.y + movingHit.h, targetHit.y + targetHit.h);
          considerY(movingCenterY, targetCenterY);
          considerY(movingHit.y, targetHit.y + targetHit.h);
          considerY(movingHit.y + movingHit.h, targetHit.y);
        });
      });

      if (bestDx !== 0) platform.x = Math.round(platform.x + bestDx);
      if (bestDy !== 0) platform.y = Math.round(platform.y + bestDy);
      platform.y = Math.round(Math.min(platform.y, EDITOR_GROUND_Y - getPlatformGroundClampOffset(platform)));
      platform.y = Math.max(-4000, platform.y);

      snapState.x = bestDx !== 0;
      snapState.y = bestDy !== 0;
      editorSnapAxesRef.current.worldX = bestDx !== 0 ? snapWorldX : null;
      editorSnapAxesRef.current.worldY = bestDy !== 0 ? snapWorldY : null;
    };

    const makeEditorDrag = (p: Platform, mode: EditorDrag['mode'], wx: number, wy: number, origText: string, editingCrop = false): EditorDrag => {
      const hits = getPlatformCollisionRects(p);
      const hit = editorCollisionModeRef.current
        ? hits[Math.max(0, Math.min(editorCollisionBoxIdxRef.current, hits.length - 1))] ?? getPlatformCollisionRect(p)
        : getPlatformCollisionRect(p);
      const editRect = getPlatformEditRect(p);
      const rotationCenterX = editRect.x + editRect.w / 2;
      const rotationCenterY = editRect.y + editRect.h / 2;
      return {
        mode,
        editingCollision: editorCollisionModeRef.current,
        editingCrop,
        startWX: wx,
        startWY: wy,
        origX: p.x,
        origY: p.y,
        origW: p.w,
        origH: p.h,
        origCropLeft: p.cropLeft ?? 0,
        origCropTop: p.cropTop ?? 0,
        origCropRight: p.cropRight ?? 0,
        origCropBottom: p.cropBottom ?? 0,
        origCollisionOffsetX: hit.x - p.x,
        origCollisionOffsetY: hit.y - p.y,
        origCollisionW: hit.w,
        origCollisionH: hit.h,
        origCollisionBoxes: (p.collisionBoxes ?? []).map((box) => ({
          ...box,
          slopeTop: box.slopeTop ? { ...box.slopeTop } : undefined,
        })),
        hadCustomCollision: hasCustomPlatformCollision(p),
        origText,
        hasMoved: false,
        origGroupPositions: [],
        origSlopeLeft: (hit as any).slopeTop?.left ?? 0,
        origSlopeRight: (hit as any).slopeTop?.right ?? 0,
        origRotation: p.rotation ?? 0,
        startAngle: Math.atan2(wy - rotationCenterY, wx - rotationCenterX),
        rotationCenterX,
        rotationCenterY,
      };
    };

    const snapshotPlatforms = (): Platform[] =>
      platformsRef.current.map(p => ({
        ...p,
        collisionBoxes: p.collisionBoxes ? p.collisionBoxes.map(b => ({
          ...b,
          slopeTop: b.slopeTop ? { ...b.slopeTop } : undefined,
        })) : undefined,
      })) as Platform[];

    const pushEditorHistory = () => {
      editorUndoStackRef.current.push(snapshotPlatforms());
      if (editorUndoStackRef.current.length > 50) editorUndoStackRef.current.shift();
      editorRedoStackRef.current = [];
    };

    const deleteEditorSelectedObjects = (): number => {
      const platforms = platformsRef.current;
      const selIdx = editorSelectedIdxRef.current;
      const selectedGroup = Array.from(editorSelectedIndicesRef.current)
        .filter((idx) => idx >= 0 && idx < platforms.length && platforms[idx].type !== 'ground');
      const deleteIndices = (selectedGroup.includes(selIdx) && selectedGroup.length > 0 ? selectedGroup : [selIdx])
        .filter((idx) => idx >= 0 && idx < platforms.length && platforms[idx].type !== 'ground')
        .sort((a, b) => b - a);

      if (deleteIndices.length === 0) return 0;

      pushEditorHistory();
      deleteIndices.forEach((idx) => {
        deletedPlatformKeysRef.current.add(getPlatformKey(platforms[idx]));
        platforms.splice(idx, 1);
      });
      saveDeletedPlatformKeys(deletedPlatformKeysRef.current);
      saveSprites(platforms);
      // Cria nova referência de array para que a comparação do spatialGrid
      // detecte a mudança e reconstrua a grade no próximo frame — sem isso,
      // objetos deletados continuam visíveis e com colisão até o próximo reload.
      platformsRef.current = platforms.slice();
      if (gsRef.current) gsRef.current.platforms = platformsRef.current;
      editorSelectedIdxRef.current = -1;
      editorSelectedIndicesRef.current = new Set();
      editorCollisionModeRef.current = false;
      editorCollisionBoxIdxRef.current = 0;
      editorDragRef.current = null;
      editorMarqueeRef.current = null;
      markEditorDirty();
      editorCopiedMsgRef.current = {
        text: deleteIndices.length === 1
          ? '× OBJETO DELETADO (Ctrl+Z para desfazer)'
          : `× ${deleteIndices.length} OBJETOS DELETADOS (Ctrl+Z para desfazer)`,
        until: Date.now() + 2500,
      };
      return deleteIndices.length;
    };

    const nudgeEditorSelectedHitbox = (dx: number, dy: number): boolean => {
      const p = platformsRef.current[editorSelectedIdxRef.current];
      if (!p || p.type === 'ground' || !editorCollisionModeRef.current) return false;
      pushEditorHistory();
      const box = ensurePlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
      box.x = Math.round(box.x + dx);
      box.y = Math.round(box.y + dy);
      clampPlatformCollisionOverrides(p);
      copyPlatText(platCoordText(p), `✓ HITBOX MOVIDA: ${dx === 0 ? '' : dx > 0 ? '→' : '←'}${dy === 0 ? '' : dy > 0 ? '↓' : '↑'}`);
      return true;
    };

    const applyEditorSnapshot = (snapshot: Platform[]) => {
      platformsRef.current = snapshot;
      if (gsRef.current) gsRef.current.platforms = snapshot;
      saveSprites(snapshot);
      editorSelectedIdxRef.current = -1;
      editorSelectedIndicesRef.current = new Set();
      editorDragRef.current = null;
      editorPendingHistoryRef.current = null;
    };

    const editorUndo = () => {
      if (editorUndoStackRef.current.length === 0) return;
      editorRedoStackRef.current.push(snapshotPlatforms());
      applyEditorSnapshot(editorUndoStackRef.current.pop()!);
    };

    const editorRedo = () => {
      if (editorRedoStackRef.current.length === 0) return;
      editorUndoStackRef.current.push(snapshotPlatforms());
      applyEditorSnapshot(editorRedoStackRef.current.pop()!);
    };

    const resetEditorTestSnapshot = () => {
      const snapshot = editorTestSnapshotRef.current;
      if (!snapshot || !gsRef.current) return false;
      const restored = clonePlatformSnapshot(snapshot);
      platformsRef.current = restored;
      gsRef.current.platforms = restored;
      runtimeLevelSnapshotRef.current = clonePlatformSnapshot(restored);
      gsRef.current.destroyedBoxIndices = [];
      gsRef.current.fallingBoxes = [];
      gsRef.current.flyingTires = [];
      gsRef.current.destroyedTireIndices = [];
      gsRef.current.bullets = [];
      gsRef.current.particles = [];
      gsRef.current.bystanders = applyNpcVolumes(makeInitialBystanders());
      editorSelectedIdxRef.current = -1;
      editorSelectedIndicesRef.current = new Set();
      editorCollisionModeRef.current = false;
      editorCollisionBoxIdxRef.current = 0;
      editorDragRef.current = null;
      editorMarqueeRef.current = null;
      editorPendingHistoryRef.current = null;
      editorCopiedMsgRef.current = {
        text: '↺ TESTE RESETADO — caixas e NPCs restaurados',
        until: Date.now() + 2800,
      };
      return true;
    };

    const onCanvasMouseMove = (e: MouseEvent) => {
      const gs = gsRef.current;
      // Fase 3 / Fase 4 (mira do mouse na perseguição policial): atualiza cursor no canvas
      if (gs?.gamePhase === 'fase3' || gs?.gamePhase === 'fase4') {
        const canvas = canvasRef.current;
        if (canvas) {
          const rect = canvas.getBoundingClientRect();
          fase3AimRef.current = {
            x: (e.clientX - rect.left) * (CANVAS_W / rect.width),
            y: (e.clientY - rect.top) * (CANVAS_H / rect.height),
          };
          if (gs.gamePhase === 'fase3') fase3MouseMovedRef.current = true;
        }
        return;
      }
      if (!gs || gs.gamePhase !== 'editor') return;
      const coords = getEditorWorldCoords(e);
      if (!coords) return;
      const { wx, wy } = coords;
      editorMouseWorldRef.current = { x: wx, y: wy };

      if (musicVolumeDragRef.current) {
        const screenX = wx - editorCamXRef.current;
        const volRect = getMusicVolumeSliderRect();
        const frac = Math.min(1, Math.max(0, (screenX - volRect.trackX) / volRect.trackW));
        musicVolumeRef.current = frac;
        setMusicVolume(frac);
        return;
      }

      // Drag da barra de volume de categoria SFX
      if (sfxCategoryVolumeDragRef.current) {
        const { category, trackX, trackW } = sfxCategoryVolumeDragRef.current;
        const screenX = wx - editorCamXRef.current;
        const frac = Math.min(1, Math.max(0, (screenX - trackX) / trackW));
        const rounded = Math.round(frac * 100) / 100;
        if (category === 'horacio') {
          horacioVolumeRef.current = rounded;
          npcVolumesRef.current[-1] = rounded;
          try { localStorage.setItem('pursuit_npc_volumes', JSON.stringify(npcVolumesRef.current)); } catch { /* ignore */ }
          persistNpcVolumes(npcVolumesRef.current);
        } else {
          sfxCategoryVolumesRef.current[category] = rounded;
          try { localStorage.setItem(`pursuit_sfx_vol_${category}`, String(rounded)); } catch { /* ignore */ }
          persistSfxCategoryVolumes(sfxCategoryVolumesRef.current);
        }
        return;
      }

      // Drag do volume do Horácio
      if (horacioVolumeDragRef.current) {
        const { trackX, trackW } = horacioVolumeDragRef.current;
        const screenX = wx - editorCamXRef.current;
        const frac = Math.min(1, Math.max(0, (screenX - trackX) / trackW));
        const rounded = Math.round(frac * 100) / 100;
        horacioVolumeRef.current = rounded;
        npcVolumesRef.current[-1] = rounded;
        try { localStorage.setItem('pursuit_npc_volumes', JSON.stringify(npcVolumesRef.current)); } catch { /* ignore */ }
        persistNpcVolumes(npcVolumesRef.current);
        return;
      }

      // Drag do volume individual de NPC
      if (npcVolumeDragRef.current) {
        const { bystander, index, trackX, trackW } = npcVolumeDragRef.current;
        const screenX = wx - editorCamXRef.current;
        const frac = Math.min(1, Math.max(0, (screenX - trackX) / trackW));
        const rounded = Math.round(frac * 100) / 100;
        bystander.sfxVolume = rounded;
        npcVolumesRef.current[index] = rounded;
        try { localStorage.setItem('pursuit_npc_volumes', JSON.stringify(npcVolumesRef.current)); } catch { /* ignore */ }
        persistNpcVolumes(npcVolumesRef.current);
        return;
      }

      // Player pose drag (resize de QUALQUER pose do Horácio)
      const pDrag = editorPlayerSpriteDragRef.current;
      if (pDrag && pDrag.target) {
        const ddx = wx - pDrag.startWX;
        const ddy = wy - pDrag.startWY;
        const MIN_SIZE = 20;
        const key = pDrag.target;
        const cur = poseDisplayOverridesRef.current[key];
        if (pDrag.mode === 'move') {
          poseDisplayOverridesRef.current[key] = { ...cur, ox: Math.round(pDrag.origOX + ddx), oy: Math.round(pDrag.origOY + ddy) };
          if (canvasRef.current) canvasRef.current.style.cursor = 'grabbing';
        } else if (pDrag.mode === 'resize-right') {
          poseDisplayOverridesRef.current[key] = { ...cur, dw: Math.max(MIN_SIZE, Math.round(pDrag.origDW + ddx)) };
        } else if (pDrag.mode === 'resize-left') {
          poseDisplayOverridesRef.current[key] = { ...cur, dw: Math.max(MIN_SIZE, Math.round(pDrag.origDW - ddx)) };
        } else if (pDrag.mode === 'resize-top') {
          poseDisplayOverridesRef.current[key] = { ...cur, dh: Math.max(MIN_SIZE, Math.round(pDrag.origDH - ddy)) };
        } else if (pDrag.mode === 'resize-bottom') {
          poseDisplayOverridesRef.current[key] = { ...cur, dh: Math.max(MIN_SIZE, Math.round(pDrag.origDH + ddy)) };
        } else if (pDrag.mode === 'resize-corner') {
          // Escala uniforme (proporção travada): calcula delta pelo eixo diagonal do canto
          const signX = pDrag.cornerSignX ?? 1;
          const signY = pDrag.cornerSignY ?? -1;
          const delta = (signX * ddx + signY * ddy) / 2;
          const scale = Math.max(0.05, (pDrag.origDW + delta) / pDrag.origDW);
          poseDisplayOverridesRef.current[key] = {
            ...cur,
            dw: Math.max(MIN_SIZE, Math.round(pDrag.origDW * scale)),
            dh: Math.max(MIN_SIZE, Math.round(pDrag.origDH * scale)),
          };
        }
        return;
      }

      // Cursor 'grab' quando hover sobre o corpo da pose selecionada
      {
        const selKey = editorAttachedSpriteSelectedRef.current;
        const g = lastPlayerGeomRef.current;
        if (selKey && g && g.poseKey === selKey && canvasRef.current) {
          const pcx = wx - editorCamXRef.current;
          const pcy = wy - editorCamYRef.current;
          const overBody = pcx >= g.destX && pcx <= g.destX + g.dw && pcy >= g.destY && pcy <= g.destY + g.dh;
          canvasRef.current.style.cursor = overBody ? 'grab' : '';
        }
      }

      const drag = editorDragRef.current;
      if (drag) {
        const dx = wx - drag.startWX;
        const dy = wy - drag.startWY;
        // Limiar de arrasto: só clicar (sem arrastar de verdade) não
        // move o objeto — antes 1px de tremida disparava o snap, o
        // objeto pulava sozinho e o auto-save gravava a posição errada.
        if (!drag.hasMoved && Math.abs(dx) <= 6 && Math.abs(dy) <= 6) {
          // ainda é clique, não arrasto
        } else {
        drag.hasMoved = true;
        const p = platformsRef.current[editorSelectedIdxRef.current];
        if (p) {
          if (drag.editingCrop) {
            const minVisible = 6;
            const clampCrop = () => {
              p.cropLeft = Math.round(Math.max(0, Math.min(p.cropLeft ?? 0, p.w - (p.cropRight ?? 0) - minVisible)));
              p.cropRight = Math.round(Math.max(0, Math.min(p.cropRight ?? 0, p.w - (p.cropLeft ?? 0) - minVisible)));
              p.cropTop = Math.round(Math.max(0, Math.min(p.cropTop ?? 0, p.h - (p.cropBottom ?? 0) - minVisible)));
              p.cropBottom = Math.round(Math.max(0, Math.min(p.cropBottom ?? 0, p.h - (p.cropTop ?? 0) - minVisible)));
            };
            if (drag.mode === 'resize-left') {
              p.cropLeft = drag.origCropLeft + dx;
            } else if (drag.mode === 'resize-right') {
              p.cropRight = drag.origCropRight - dx;
            } else if (drag.mode === 'resize-top') {
              p.cropTop = drag.origCropTop + dy;
            } else if (drag.mode === 'resize-bottom') {
              p.cropBottom = drag.origCropBottom - dy;
            } else if (drag.mode === 'resize-corner') {
              p.cropRight = drag.origCropRight - dx;
              p.cropTop = drag.origCropTop + dy;
            }
            clampCrop();
          } else if (drag.editingCollision) {
            const box = ensurePlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
            const maxCollisionBottom = getPlatformCollisionMaxBottom(p);
            const freeHitbox = !!p.freeHitbox;
            if (drag.mode === 'move') {
              box.x = freeHitbox
                ? Math.round(drag.origCollisionOffsetX + dx)
                : Math.round(Math.max(0, Math.min(drag.origCollisionOffsetX + dx, p.w - drag.origCollisionW)));
              box.y = freeHitbox
                ? Math.round(drag.origCollisionOffsetY + dy)
                : Math.round(Math.max(0, Math.min(drag.origCollisionOffsetY + dy, maxCollisionBottom - drag.origCollisionH)));
            } else if (drag.mode === 'resize-right') {
              box.w = freeHitbox
                ? Math.round(Math.max(6, drag.origCollisionW + dx))
                : Math.round(Math.max(6, Math.min(drag.origCollisionW + dx, p.w - drag.origCollisionOffsetX)));
            } else if (drag.mode === 'resize-left') {
              const maxW = freeHitbox ? Infinity : drag.origCollisionOffsetX + drag.origCollisionW;
              const newW = Math.round(Math.max(6, Math.min(drag.origCollisionW - dx, maxW)));
              box.x = Math.round(drag.origCollisionOffsetX + drag.origCollisionW - newW);
              box.w = newW;
            } else if (drag.mode === 'resize-top') {
              const maxH = freeHitbox ? Infinity : drag.origCollisionOffsetY + drag.origCollisionH;
              const newH = Math.round(Math.max(6, Math.min(drag.origCollisionH - dy, maxH)));
              box.y = Math.round(drag.origCollisionOffsetY + drag.origCollisionH - newH);
              box.h = newH;
            } else if (drag.mode === 'resize-bottom') {
              box.h = freeHitbox
                ? Math.round(Math.max(6, drag.origCollisionH + dy))
                : Math.round(Math.max(6, Math.min(drag.origCollisionH + dy, maxCollisionBottom - drag.origCollisionOffsetY)));
            } else if (drag.mode === 'resize-corner') {
              const scale = Math.max(0.05, (drag.origCollisionW + dx) / drag.origCollisionW);
              box.w = freeHitbox
                ? Math.round(Math.max(6, drag.origCollisionW * scale))
                : Math.round(Math.max(6, Math.min(drag.origCollisionW * scale, p.w - drag.origCollisionOffsetX)));
              box.h = freeHitbox
                ? Math.round(Math.max(6, drag.origCollisionH * scale))
                : Math.round(Math.max(6, Math.min(drag.origCollisionH * scale, maxCollisionBottom - drag.origCollisionOffsetY)));
            } else if (drag.mode === 'slope-left') {
              if (!box.slopeTop) box.slopeTop = { left: 0, right: 0 };
              box.slopeTop.left = Math.max(0, Math.min(box.h, drag.origSlopeLeft + dy));
            } else if (drag.mode === 'slope-right') {
              if (!box.slopeTop) box.slopeTop = { left: 0, right: 0 };
              box.slopeTop.right = Math.max(0, Math.min(box.h, drag.origSlopeRight + dy));
            }
            clampPlatformCollisionOverrides(p);
          } else if (drag.mode === 'rotate') {
            const angle = Math.atan2(wy - drag.rotationCenterY, wx - drag.rotationCenterX);
            const deltaDeg = (angle - drag.startAngle) * 180 / Math.PI;
            let nextRotation = drag.origRotation + deltaDeg;
            if (e.shiftKey) nextRotation = Math.round(nextRotation / 15) * 15;
            nextRotation = ((nextRotation % 360) + 360) % 360;
            if (nextRotation > 180) nextRotation -= 360;
            p.rotation = Math.round(nextRotation);
            if (Math.abs(p.rotation) < 1) delete p.rotation;
          } else if (drag.mode === 'move') {
            if (drag.origGroupPositions.length > 0) {
              const groupEntries = [
                { idx: editorSelectedIdxRef.current, origX: drag.origX, origY: drag.origY },
                ...drag.origGroupPositions,
              ].filter(({ idx }) => idx >= 0 && idx < platformsRef.current.length && platformsRef.current[idx]?.type !== 'ground');
              const ignored = new Set(groupEntries.map(({ idx }) => idx));
              const requestedDx = Math.round(dx);
              let requestedDy = Math.round(dy);
              const maxDy = Math.min(...groupEntries.map(({ idx, origY }) => {
                const gp = platformsRef.current[idx];
                return gp ? EDITOR_GROUND_Y - getPlatformGroundClampOffset(gp) - origY : requestedDy;
              }));
              const minDy = Math.max(...groupEntries.map(({ origY }) => -4000 - origY));
              requestedDy = Math.max(minDy, Math.min(requestedDy, maxDy));
              groupEntries.forEach(({ idx, origX, origY }) => {
                const gp = platformsRef.current[idx];
                if (!gp) return;
                gp.x = Math.round(origX + requestedDx);
                if (gp.type !== 'pothole') gp.y = Math.round(origY + requestedDy);
              });
              const groupBasePositions = groupEntries.map(({ idx }) => {
                const gp = platformsRef.current[idx];
                return { idx, x: gp?.x ?? 0, y: gp?.y ?? 0 };
              });

              // Testa snap em TODOS os membros do grupo e pega o melhor delta em cada eixo.
              // considerX/Y ignoram delta=0 (já alinhado), evitando que alinhar perfeitamente
              // bloqueie snaps legítimos de outros membros ou alvos nessa mesma chamada.
              let bestSnapDx = 0;
              let bestSnapDy = 0;
              let bestAbsDx = Infinity;
              let bestAbsDy = Infinity;
              let bestWorldX: number | null = null;
              let bestWorldY: number | null = null;
              for (const { idx } of groupBasePositions) {
                const gp = platformsRef.current[idx];
                if (!gp) continue;
                // Grupos sempre usam o threshold maior (UNSNAP) para evitar que o snap
                // trave em 0 após soltar: sem isso, grupos ficam no limbo entre SNAP e UNSNAP.
                editorSnapStateRef.current.x = true;
                editorSnapStateRef.current.y = true;
                const preX = gp.x;
                const preY = gp.y;
                snapEditorPlatform(gp, idx, ignored);
                const mdx = gp.x - preX;
                const mdy = gp.y - preY;
                gp.x = preX;
                gp.y = preY;
                if (mdx !== 0 && Math.abs(mdx) < bestAbsDx) {
                  bestAbsDx = Math.abs(mdx);
                  bestSnapDx = mdx;
                  bestWorldX = editorSnapAxesRef.current.worldX;
                }
                if (mdy !== 0 && Math.abs(mdy) < bestAbsDy) {
                  bestAbsDy = Math.abs(mdy);
                  bestSnapDy = mdy;
                  bestWorldY = editorSnapAxesRef.current.worldY;
                }
              }

              editorSnapStateRef.current.x = bestSnapDx !== 0;
              editorSnapStateRef.current.y = bestSnapDy !== 0;
              editorSnapAxesRef.current.worldX = bestWorldX;
              editorSnapAxesRef.current.worldY = bestWorldY;
              const snapDx = bestSnapDx;
              let snapDy = bestSnapDy;
              if (snapDx !== 0 || snapDy !== 0) {
                const maxSnapDy = Math.min(...groupBasePositions.map(({ idx, y }) => {
                  const gp = platformsRef.current[idx];
                  return gp ? EDITOR_GROUND_Y - getPlatformGroundClampOffset(gp) - y : snapDy;
                }));
                const minSnapDy = Math.max(...groupBasePositions.map(({ y }) => -4000 - y));
                snapDy = Math.max(minSnapDy, Math.min(snapDy, maxSnapDy));
                groupBasePositions.forEach(({ idx, x, y }) => {
                  const gp = platformsRef.current[idx];
                  if (!gp) return;
                  gp.x = Math.round(x + snapDx);
                  if (gp.type !== 'pothole') gp.y = Math.round(y + snapDy);
                });
              }
            } else {
              p.x = Math.round(drag.origX + dx);
              if (p.type === 'pothole') {
                // potholes só movem horizontalmente — Y permanentemente fixo em GROUND_Y
                p.y = EDITOR_GROUND_Y;
                snapEditorPlatform(p, editorSelectedIdxRef.current);
                p.y = EDITOR_GROUND_Y; // restaura após snap (que pode ter alterado Y)
              } else {
                p.y = Math.round(Math.min(drag.origY + dy, EDITOR_GROUND_Y - getPlatformGroundClampOffset(p)));
                p.y = Math.max(-4000, p.y);
                snapEditorPlatform(p, editorSelectedIdxRef.current);
              }
            }
          } else if (drag.mode === 'resize-right') {
            p.w = Math.round(Math.max(10, drag.origW + dx));
            if (drag.hadCustomCollision) {
              if (drag.origCollisionBoxes.length > 0) {
                p.collisionBoxes = drag.origCollisionBoxes.map((box) => ({
                  x: Math.round(box.x * (p.w / drag.origW)),
                  y: box.y,
                  w: Math.round(box.w * (p.w / drag.origW)),
                  h: box.h,
                  slopeTop: box.slopeTop ? { ...box.slopeTop } : undefined,
                }));
                clampPlatformCollisionOverrides(p);
              } else {
                p.collisionOffsetX = Math.round(drag.origCollisionOffsetX * (p.w / drag.origW));
                p.collisionOffsetY = Math.round(drag.origCollisionOffsetY);
                p.collisionW = Math.round(drag.origCollisionW * (p.w / drag.origW));
                p.collisionH = Math.round(drag.origCollisionH);
                clampPlatformCollisionOverrides(p);
              }
            }
          } else if (drag.mode === 'resize-left') {
            const newW = Math.round(Math.max(10, drag.origW - dx));
            p.x = Math.round(drag.origX + drag.origW - newW);
            p.w = newW;
            if (drag.hadCustomCollision) {
              if (drag.origCollisionBoxes.length > 0) {
                p.collisionBoxes = drag.origCollisionBoxes.map((box) => ({
                  x: Math.round(box.x * (p.w / drag.origW)),
                  y: box.y,
                  w: Math.round(box.w * (p.w / drag.origW)),
                  h: box.h,
                  slopeTop: box.slopeTop ? { ...box.slopeTop } : undefined,
                }));
                clampPlatformCollisionOverrides(p);
              } else {
                p.collisionOffsetX = Math.round(drag.origCollisionOffsetX * (p.w / drag.origW));
                p.collisionOffsetY = Math.round(drag.origCollisionOffsetY);
                p.collisionW = Math.round(drag.origCollisionW * (p.w / drag.origW));
                p.collisionH = Math.round(drag.origCollisionH);
                clampPlatformCollisionOverrides(p);
              }
            }
          } else if (drag.mode === 'resize-top') {
            const newH = Math.round(Math.max(10, drag.origH - dy));
            p.y = Math.round(drag.origY + drag.origH - newH);
            p.h = newH;
            if (drag.hadCustomCollision) {
              if (drag.origCollisionBoxes.length > 0) {
                p.collisionBoxes = drag.origCollisionBoxes.map((box) => ({
                  x: box.x,
                  y: Math.round(box.y * (p.h / drag.origH)),
                  w: box.w,
                  h: Math.round(box.h * (p.h / drag.origH)),
                  slopeTop: box.slopeTop ? {
                    left: Math.round(box.slopeTop.left * (p.h / drag.origH)),
                    right: Math.round(box.slopeTop.right * (p.h / drag.origH)),
                  } : undefined,
                }));
                clampPlatformCollisionOverrides(p);
              } else {
                p.collisionOffsetX = Math.round(drag.origCollisionOffsetX);
                p.collisionOffsetY = Math.round(drag.origCollisionOffsetY * (p.h / drag.origH));
                p.collisionW = Math.round(drag.origCollisionW);
                p.collisionH = Math.round(drag.origCollisionH * (p.h / drag.origH));
                clampPlatformCollisionOverrides(p);
              }
            }
          } else if (drag.mode === 'resize-bottom') {
            p.h = Math.round(Math.max(10, drag.origH + dy));
            if (drag.hadCustomCollision) {
              if (drag.origCollisionBoxes.length > 0) {
                p.collisionBoxes = drag.origCollisionBoxes.map((box) => ({
                  x: box.x,
                  y: Math.round(box.y * (p.h / drag.origH)),
                  w: box.w,
                  h: Math.round(box.h * (p.h / drag.origH)),
                  slopeTop: box.slopeTop ? {
                    left: Math.round(box.slopeTop.left * (p.h / drag.origH)),
                    right: Math.round(box.slopeTop.right * (p.h / drag.origH)),
                  } : undefined,
                }));
                clampPlatformCollisionOverrides(p);
              } else {
                p.collisionOffsetX = Math.round(drag.origCollisionOffsetX);
                p.collisionOffsetY = Math.round(drag.origCollisionOffsetY * (p.h / drag.origH));
                p.collisionW = Math.round(drag.origCollisionW);
                p.collisionH = Math.round(drag.origCollisionH * (p.h / drag.origH));
                clampPlatformCollisionOverrides(p);
              }
            }
          } else if (drag.mode === 'resize-corner') {
            const scale = Math.max(0.05, (drag.origW + dx) / drag.origW);
            const newW = Math.round(Math.max(10, drag.origW * scale));
            const newH = Math.round(Math.max(10, drag.origH * scale));
            p.w = newW;
            p.h = newH;
            p.y = Math.round(drag.origY + drag.origH - newH);
            if (drag.hadCustomCollision) {
              if (drag.origCollisionBoxes.length > 0) {
                p.collisionBoxes = drag.origCollisionBoxes.map((box) => ({
                  x: Math.round(box.x * (p.w / drag.origW)),
                  y: Math.round(box.y * (p.h / drag.origH)),
                  w: Math.round(box.w * (p.w / drag.origW)),
                  h: Math.round(box.h * (p.h / drag.origH)),
                  slopeTop: box.slopeTop ? {
                    left: Math.round(box.slopeTop.left * (p.h / drag.origH)),
                    right: Math.round(box.slopeTop.right * (p.h / drag.origH)),
                  } : undefined,
                }));
                clampPlatformCollisionOverrides(p);
              } else {
                p.collisionOffsetX = Math.round(drag.origCollisionOffsetX * (p.w / drag.origW));
                p.collisionOffsetY = Math.round(drag.origCollisionOffsetY * (p.h / drag.origH));
                p.collisionW = Math.round(drag.origCollisionW * (p.w / drag.origW));
                p.collisionH = Math.round(drag.origCollisionH * (p.h / drag.origH));
                clampPlatformCollisionOverrides(p);
              }
            }
          }
        }
        }
        return;
      }

      // Marquee drag tracking
      if (editorMarqueeRef.current) {
        editorMarqueeRef.current.endWX = wx;
        editorMarqueeRef.current.endWY = wy;
        return;
      }

      // Middle-button pan
      {
        let hovIdx = -1;
        for (let _i = platformsRef.current.length - 1; _i >= 0; _i--) {
          const _p = platformsRef.current[_i];
          if (_p.type === 'ground') continue;
          if (isEditorPointInsidePlatform(wx, wy, _p)) { hovIdx = _i; break; }
        }
        editorHoveredIdxRef.current = hovIdx;
      }
    };

    let middleDragging = false;
    let middleLastX = 0;
    let middleLastY = 0;

    const onCanvasMouseDown = (e: MouseEvent) => {
      const gs = gsRef.current;
      if (!gs) return;

      // Clique/toque na Fase 2/3: guardado p/ o update consumir (intro/botões)
      if ((gs.gamePhase === 'fase2' || gs.gamePhase === 'fase3' || gs.gamePhase === 'fase4') && e.button === 0) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        fase2ClickRef.current = {
          x: (e.clientX - rect.left) * (CANVAS_W / rect.width),
          y: (e.clientY - rect.top) * (CANVAS_H / rect.height),
        };
        if (gs.gamePhase === 'fase3' || gs.gamePhase === 'fase4') {
          fase3AimRef.current = fase2ClickRef.current;
          // quem atira é o pointerdown de mouse/caneta (onPointerDown
          // do canvas, botão segurado = gatilho); aqui só a mira e o
          // clique das caixas da intro. No toque, arrastar mira e o
          // botão ATIRAR atira (sem tiro acidental ao mirar).
        }
        return;
      }

        // Clique/toque no MENU INICIAL da tela de capturado
      if (gs.gamePhase === 'victory' && e.button === 0) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const mx = (e.clientX - rect.left) * (CANVAS_W / rect.width);
        const my = (e.clientY - rect.top) * (CANVAS_H / rect.height);
        const areas = getVictoryHitAreas();
        const hit = (b: { x: number; y: number; w: number; h: number }) =>
          mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h;
        if (hit(areas.againBtn)) { victoryFocusRef.current = 0; spaceJustPressed.current = true; }
        else if (hit(areas.menuBtn)) { victoryFocusRef.current = 1; spaceJustPressed.current = true; }
        return;
      }

      if (gs.gamePhase === 'gameover' && e.button === 0) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const mx = (e.clientX - rect.left) * (CANVAS_W / rect.width);
        const my = (e.clientY - rect.top) * (CANVAS_H / rect.height);
        const { menuBtn } = getGameOverHitAreas();
        if (mx >= menuBtn.x && mx <= menuBtn.x + menuBtn.w && my >= menuBtn.y && my <= menuBtn.y + menuBtn.h) {
          spaceJustPressed.current = true;
        }
        return;
      }

        // Clique/toque no VOLTAR das opções
      if (gs.gamePhase === 'menu' && showOptionsRef.current && e.button === 0) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const mx = (e.clientX - rect.left) * (CANVAS_W / rect.width);
        const my = (e.clientY - rect.top) * (CANVAS_H / rect.height);
        const areas = getOptionsHitAreas();
        const hitBtn = (b: { x: number; y: number; w: number; h: number }) =>
          mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h;
        if (optionsViewRef.current === 'drones') {
          if (hitBtn(areas.dronePrev)) cycleDroneSkin(-1);
          else if (hitBtn(areas.droneNext)) cycleDroneSkin(1);
          else if (hitBtn(areas.droneOkBtn)) confirmDroneSkin();
          else if (hitBtn(areas.droneBackBtn)) optionsViewRef.current = 'main';
        } else if (optionsViewRef.current === 'music') {
          if (hitBtn(areas.musicPhasePlay)) togglePreview('phase');
          else if (hitBtn(areas.musicMenuPlay)) togglePreview('menu');
          else if (hitBtn(areas.musicPhasePrev) || hitBtn(areas.musicPhaseNext)) cyclePhaseMusic();
          else if (hitBtn(areas.musicMenuPrev) || hitBtn(areas.musicMenuNext)) cycleMenuMusic();
          else if (hitBtn(areas.musicOkBtn)) confirmMusic();
          else if (hitBtn(areas.musicBackBtn)) discardMusic();
        } else if (hitBtn(areas.dronesBtn)) {
          pendingDroneSkinRef.current = droneSkinRef.current;
          optionsViewRef.current = 'drones';
        } else if (hitBtn(areas.musicBtn)) {
          pendingPhaseMusicRef.current = phaseMusicRef.current;
          pendingMenuMusicRef.current = menuMusicRef.current;
          previewPlayingRef.current = null;
          stopBeat();
          optionsViewRef.current = 'music';
        } else if (hitBtn(areas.voicesBtn)) {
          toggleCharacterVoices();
        } else if (hitBtn(areas.backBtn)) {
          escJustPressed.current = true;
        }
        return;
      }

        // Clique/toque nos botões da pausa
      if (gs.gamePhase === 'paused' && e.button === 0) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const mx = (e.clientX - rect.left) * (CANVAS_W / rect.width);
        const my = (e.clientY - rect.top) * (CANVAS_H / rect.height);
        const { continueBtn, menuBtn } = getPauseHitAreas();
        const hit = (b: { x: number; y: number; w: number; h: number }) =>
          mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h;
        if (hit(continueBtn) || hit(menuBtn)) {
          pauseSelection.current = hit(menuBtn) ? 1 : 0;
          enterJustPressed.current = true;
        }
        return;
      }

        // Cliques no menu inicial (incluindo o submenu de corrida)
      if (gs.gamePhase === 'menu' && e.button === 0 && !showOptionsRef.current && !rankingPanelOpenRef.current && !onlinePanelOpenRef.current) {
        // Inicia trilha do menu (chiptune) na primeira interação do usuário
        if (!menuMutedRef.current) {
          setMusicType(menuMusicType());
          startBeat();
        }
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const mx = (e.clientX - rect.left) * (CANVAS_W / rect.width);
        const my = (e.clientY - rect.top) * (CANVAS_H / rect.height);
        const { storyBtnX, storyBtnY, storyBtnW, storyBtnH, chapterBtnX, chapterBtnY, chapterBtnW, chapterBtnH, raceBtnX, raceBtnY, raceBtnW, raceBtnH, onlineBtnX, onlineBtnY, onlineBtnW, onlineBtnH, trainBtnX, trainBtnY, trainBtnW, trainBtnH, optBtnX, optBtnY, optBtnW, optBtnH } = getMenuHitAreas();
        if (storyMenuOpenRef.current) {
          // Geometria igual à do desenho (render.ts): 4 linhas de 52px,
          // a primeira em CANVAS_H/2 - 82, retângulos 360x44 centrados.
          const storyFirstRowY = CANVAS_H / 2 - 82;
          const storyCx = CANVAS_W / 2;
          // Pílula de bastidores à direita de cada fase (geometria do
          // desenho em render.ts): toca/pausa o episódio sem sair da seleção.
          for (let i = 0; i < 3; i++) {
            const rowY = storyFirstRowY + i * 52;
            if (mx >= storyCx + 188 && mx <= storyCx + 316 && my >= rowY - 22 && my <= rowY + 22) {
              storyFocusRef.current = i;
              storyFocusColRef.current = 1;
              toggleBastidores(i);
              return;
            }
          }
          for (let i = 0; i < 4; i++) {
            const rowY = storyFirstRowY + i * 52;
            if (mx >= storyCx - 180 && mx <= storyCx + 180 && my >= rowY - 22 && my <= rowY + 22) {
              storyFocusRef.current = i;
              storyFocusColRef.current = 0;
              storyMenuOpenRef.current = false;
              if (i === 0) resetGame('story');
              else if (i === 1) startFase2();
              else if (i === 2) startFase3();
              else startFase4c(); // Fase 4 oficial: Road Rash
              break;
            }
          }
          return;
        }
        if (raceMenuOpenRef.current) {
          // O item clicado é o que está sob o mouse — não o item com
          // foco do teclado. Antes o clique só olhava a linha do item
          // focado: clicar em ONLINE 1V1 (ou na seta de VITÓRIAS) com
          // outro item focado não fazia nada (ou mexia no item errado).
          // Geometria igual à do desenho (render.ts): 4 linhas de 46 px,
          // a primeira em CANVAS_H/2 - 38, cada uma num retângulo de
          // 340 px de largura (cx ± 170) por 32 px de altura (y-20..y+12).
          const raceFirstRowY = CANVAS_H / 2 - 38;
          const raceCx = CANVAS_W / 2;
          const clickedIdx = Math.floor((my - (raceFirstRowY - 20)) / 46);
          const clickedRow =
            clickedIdx >= 0 && clickedIdx < 4 &&
            my <= raceFirstRowY + clickedIdx * 46 + 12 &&
            mx >= raceCx - 170 && mx <= raceCx + 170
              ? clickedIdx
              : -1;
          if (clickedRow >= 0) {
            raceFocusRef.current = clickedRow;
            if (clickedRow === 0) {
              raceDroneEnabledRef.current = !raceDroneEnabledRef.current;
            } else if (clickedRow === 1) {
              raceCheckpointsEnabledRef.current = !raceCheckpointsEnabledRef.current;
            } else if (clickedRow === 2) {
              raceRoundTargetRef.current = (raceRoundTargetRef.current % 3 + 1) as 1 | 2 | 3;
            } else {
              raceMenuOpenRef.current = false;
              resetGame('race');
            }
          }
          return;
        }
        if (mx >= storyBtnX && mx <= storyBtnX + storyBtnW && my >= storyBtnY && my <= storyBtnY + storyBtnH) {
          storyMenuOpenRef.current = true;
          storyFocusRef.current = 0;
          storyFocusColRef.current = 0;
          return;
        }
        if (mx >= chapterBtnX && mx <= chapterBtnX + chapterBtnW && my >= chapterBtnY && my <= chapterBtnY + chapterBtnH) {
          setChapterOpen(true);
          return;
        }
        if (mx >= raceBtnX && mx <= raceBtnX + raceBtnW && my >= raceBtnY && my <= raceBtnY + raceBtnH) {
          raceMenuOpenRef.current = true;
          raceFocusRef.current = 0;
          return;
        }
        if (mx >= onlineBtnX && mx <= onlineBtnX + onlineBtnW && my >= onlineBtnY && my <= onlineBtnY + onlineBtnH) {
          openOnlineLobby();
          return;
        }
        if (mx >= trainBtnX && mx <= trainBtnX + trainBtnW && my >= trainBtnY && my <= trainBtnY + trainBtnH) {
          trainingJustPressed.current = true;
          return;
        }
        if (mx >= optBtnX && mx <= optBtnX + optBtnW && my >= optBtnY && my <= optBtnY + optBtnH) {
          musicTypeRef.current = getMusicType();
          showOptionsRef.current = true;
            optionsViewRef.current = 'main';
          return;
        }
      }

      // Botão direito em jogo: spawna Horácio exatamente na posição do clique
      if (gs.gamePhase === 'playing' && e.button === 2) {
        e.preventDefault();
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const scaleX = CANVAS_W / rect.width;
        const scaleY = CANVAS_H / rect.height;
        const cx = (e.clientX - rect.left) * scaleX;
        const cy = (e.clientY - rect.top) * scaleY;
        const worldX = cx + gs.camera.x;
        const worldY = cy + gs.camera.y;
        gs.player.x = worldX - gs.player.w / 2;
        gs.player.y = worldY - gs.player.h; // pés no ponto clicado
        gs.player.vx = 0;
        gs.player.vy = 0;
        playCamFreeYRef.current = 0; // reanexa câmera ao jogador após spawn
        gs.player.onGround = false;
        gs.player.state = 'jump';
        gs.player.health = gs.player.maxHealth;
        gs.player.invincible = false;
        gs.player.hurtStunTimer = 0;
        return;
      }

      if (gs.gamePhase === 'playing' && editorTestModeRef.current && e.button === 0) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const scaleX = CANVAS_W / rect.width;
        const scaleY = CANVAS_H / rect.height;
        const cx = (e.clientX - rect.left) * scaleX;
        const cy = (e.clientY - rect.top) * scaleY;
        const wx = cx + gs.camera.x;
        const wy = cy + gs.camera.y;
        let idx = -1;
        for (let _i = platformsRef.current.length - 1; _i >= 0; _i--) {
          const _p = platformsRef.current[_i];
          if (_p.type === 'ground') continue;
          if (isEditorPointInsidePlatform(wx, wy, _p)) { idx = _i; break; }
        }
        if (idx >= 0) {
          e.preventDefault();
          editorCamXRef.current = gs.camera.x;
          gs.gamePhase = 'editor';
          gs.camera.x = editorCamXRef.current;
          stopDogAmbient();
          editorSelectedIdxRef.current = idx;
          editorSelectedIndicesRef.current = new Set([idx]);
          editorCollisionModeRef.current = false;
          editorCollisionBoxIdxRef.current = 0;
          editorDragRef.current = null;
          editorMarqueeRef.current = null;
          const p = platformsRef.current[idx];
          copyPlatText(platCoordText(p), `✓ VOLTOU AO EDITOR: ${platCoordText(p)}`);
        }
        return;
      }

      if (gs.gamePhase !== 'editor') return;

      if (e.button === 1) {
        e.preventDefault();
        middleDragging = true;
        middleLastX = e.clientX;
        middleLastY = e.clientY;
        if (canvasRef.current) canvasRef.current.style.cursor = 'grabbing';
        return;
      }

      if (e.button !== 0) return;
      const coords = getEditorWorldCoords(e);
      if (!coords) return;
      const { wx, wy } = coords;

      // Undo/Redo/Upload + Chave de exportação (barra topo — screen space)
      const screenX = wx - editorCamXRef.current;   // = cx
      const screenY = wy - editorCamYRef.current;   // = cy
      if (screenY >= 27 && screenY <= 45) {
        const sfxRect = getSfxCategoryVolumeSliderRect();
        if (screenX >= sfxRect.trackX - 10 && screenX <= sfxRect.trackX + sfxRect.trackW + 10) {
          // Determina categoria do objeto selecionado
          let category: string | null = null;
          const _selIdx = editorSelectedIdxRef.current;
          const _selPlat = _selIdx >= 0 ? platformsRef.current[_selIdx] : null;
          if (_selPlat?.type === 'box') category = 'box';
          else if (_selPlat?.type === 'tire' || _selPlat?.type === 'tireHideout') category = 'tire';
          else if (_selPlat?.type === 'obstacle') category = 'obstacle';
          else if (
            _selPlat?.type === 'car' ||
            (_selPlat?.type === 'sprite' && _selPlat?.customSpriteName === 'carro_abandonado_pixelart_1776652992846.webp')
          ) category = 'car';
          else if (editorAttachedSpriteSelectedRef.current !== null) category = 'horacio';
          if (category) {
            const frac = Math.min(1, Math.max(0, (screenX - sfxRect.trackX) / sfxRect.trackW));
            const rounded = Math.round(frac * 100) / 100;
            if (category === 'horacio') {
              horacioVolumeRef.current = rounded;
              npcVolumesRef.current[-1] = rounded;
              try { localStorage.setItem('pursuit_npc_volumes', JSON.stringify(npcVolumesRef.current)); } catch { /* ignore */ }
              persistNpcVolumes(npcVolumesRef.current);
            } else {
              sfxCategoryVolumesRef.current[category] = rounded;
              try { localStorage.setItem(`pursuit_sfx_vol_${category}`, String(rounded)); } catch { /* ignore */ }
              persistSfxCategoryVolumes(sfxCategoryVolumesRef.current);
            }
            sfxCategoryVolumeDragRef.current = { category, trackX: sfxRect.trackX, trackW: sfxRect.trackW };
          }
          return;
        }
      }

      if (screenY >= 5 && screenY <= 23) {
        const volRect = getMusicVolumeSliderRect();
        if (screenX >= volRect.trackX - 10 && screenX <= volRect.trackX + volRect.trackW + 10) {
          musicVolumeDragRef.current = true;
          const frac = Math.min(1, Math.max(0, (screenX - volRect.trackX) / volRect.trackW));
          musicVolumeRef.current = frac;
          setMusicVolume(frac);
          return;
        }
        if (screenX >= 166 && screenX <= 220) { editorUndo(); return; }
        if (screenX >= 224 && screenX <= 278) { editorRedo(); return; }
        if (screenX >= 286 && screenX <= 376) { spriteUploadInputRef.current?.click(); return; }
        if (screenX >= 380 && screenX <= 452) { openGallery(); return; }
        // Botão SALVAR (compacto, 90px, após GALERIA)
        if (screenX >= 456 && screenX <= 546) {
          const baseline = editorBaselineKeysRef.current;
          const currentKeys = new Set(platformsRef.current.map(p => platBaseKey(p)));
          // add: estão no estado atual mas não na baseline
          const addItems = platformsRef.current
            .filter(p => p.type !== 'ground' && !baseline.has(platBaseKey(p)))
            .map(p => {
              const item: {
                t: string;
                x: number;
                y: number;
                w: number;
                h: number;
                r?: number;
                img?: string;
                cw?: number;
                ch?: number;
                cox?: number;
                coy?: number;
                boxes?: Array<{ x: number; y: number; w: number; h: number; sl?: number; sr?: number }>;
              } = {
                t: p.type[0],
                x: p.x,
                y: Math.round(p.y - GROUND_Y),
                w: p.w,
                h: p.h,
              };
              const rot = Math.round(p.rotation ?? 0);
              if (rot !== 0) item.r = rot;
              if (p.type === 'sprite' && p.customSpriteName) item.img = p.customSpriteName;
              if (p.collisionBoxes && p.collisionBoxes.length > 0) {
                item.boxes = getPlatformCollisionBoxes(p).map((box) => ({
                  x: box.x,
                  y: box.y,
                  w: box.w,
                  h: box.h,
                  ...(box.slopeTop ? { sl: box.slopeTop.left, sr: box.slopeTop.right } : {}),
                }));
              } else if (hasCustomPlatformCollision(p)) {
                const hit = getPlatformCollisionRect(p);
                item.cw = Math.round(hit.w);
                item.ch = Math.round(hit.h);
                item.cox = Math.round(hit.x - p.x);
                item.coy = Math.round(hit.y - p.y);
              }
              return item;
            });
          // del: estavam na baseline mas não estão mais no estado atual
          const delItems: Array<{ t: string; x: number; y: number; w: number; h: number }> = [];
          for (const key of baseline) {
            if (!currentKeys.has(key)) {
              const parts = key.split(':');
              if (parts.length >= 5) {
                delItems.push({
                  t: parts[0][0],
                  x: Number(parts[1]),
                  y: Math.round(Number(parts[2]) - GROUND_Y),
                  w: Number(parts[3]),
                  h: Number(parts[4]),
                });
              }
            }
          }
          const total = addItems.length + delItems.length;
          const exportStr = total === 0 ? '{}' : JSON.stringify({ add: addItems, del: delItems });

          // Cancela qualquer auto-save pendente para forçar a persistência agora
          if (editorAutoSaveTimerRef.current !== null) {
            clearTimeout(editorAutoSaveTimerRef.current);
            editorAutoSaveTimerRef.current = null;
          }
          // Salva patch permanente no servidor — sempre executa, mesmo com diff 0
          // (a baseline pode estar fora de sincronia depois de HMR).
          editorCopiedMsgRef.current = { text: '⏳ SALVANDO FASE NO PROJETO...', until: Date.now() + 8000 };
          persistLevelPatch().then((ok) => {
            if (ok) {
              editorCopiedMsgRef.current = {
                text: `✓ FASE SALVA NO PROJETO (${editorSaveStatusMessageRef.current})`,
                until: Date.now() + 4000,
              };
            } else {
              editorCopiedMsgRef.current = {
                text: `⚠ ${editorSaveStatusMessageRef.current || 'erro ao salvar'}`,
                until: Date.now() + 5000,
              };
            }
          });
          if (total > 0) navigator.clipboard.writeText(exportStr).catch(() => {});
          return;
        }
      }

      // ── Linha 2: Checkpoints (Y=27..45) ────────────────────────────────────
      if (screenY >= 27 && screenY <= 45) {
        const cp2BtnX = 8;
        const cp2BtnW = 30;
        const cp2BtnGap = 4;
        const checkpoints = getEditorCheckpoints();
        for (let ci = 0; ci < checkpoints.length; ci++) {
          const btnX = cp2BtnX + ci * (cp2BtnW + cp2BtnGap);
          if (screenX >= btnX && screenX <= btnX + cp2BtnW) {
            editorCheckpointIdxRef.current = ci;
            editorCamXRef.current = Math.max(0, checkpoints[ci].x - CANVAS_W / 2);
            editorCopiedMsgRef.current = {
              text: `✓ ${checkpoints[ci].label} ATIVO — x:${checkpoints[ci].x}`,
              until: Date.now() + 1800,
            };
            e.preventDefault();
            return;
          }
        }
        const addCpBtnX = cp2BtnX + checkpoints.length * (cp2BtnW + cp2BtnGap) + 4;
        if (screenX >= addCpBtnX && screenX <= addCpBtnX + 36) {
          const x = Math.round(editorCamXRef.current + CANVAS_W / 2);
          const merged = [...editorCustomCheckpointsRef.current, { label: '', x }];
          merged.sort((a, b) => a.x - b.x);
          merged.forEach((cp, i) => { cp.label = `CP${i + 1}`; });
          editorCustomCheckpointsRef.current = merged;
          const newIdx = merged.findIndex(cp => cp.x === x);
          editorCheckpointIdxRef.current = newIdx;
          const newLabel = merged[newIdx]?.label ?? `CP${merged.length}`;
          fetch('/__editor/save-level-patch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ checkpoints: editorCustomCheckpointsRef.current }),
          }).then(() => {
            editorCopiedMsgRef.current = { text: `✓ ${newLabel} SALVO EM x:${x}`, until: Date.now() + 3000 };
          }).catch(() => {
            editorCopiedMsgRef.current = { text: `✓ ${newLabel} CRIADO EM x:${x} (erro ao salvar)`, until: Date.now() + 3000 };
          });
          e.preventDefault();
          return;
        }
        const delCpBtnX = addCpBtnX + 40;
        if (screenX >= delCpBtnX && screenX <= delCpBtnX + 36) {
          const idx = editorCheckpointIdxRef.current;
          const cps = editorCustomCheckpointsRef.current;
          if (idx < 0 || idx >= cps.length) {
            editorCopiedMsgRef.current = { text: '⚠ Selecione um CP antes de excluir', until: Date.now() + 2500 };
            e.preventDefault();
            return;
          }
          const pending = editorCheckpointDeleteConfirmRef.current;
          if (!pending || pending.idx !== idx || pending.until < Date.now()) {
            editorCheckpointDeleteConfirmRef.current = { idx, until: Date.now() + 3000 };
            editorCopiedMsgRef.current = {
              text: `⚠ Clique de novo em − CP para excluir ${cps[idx].label}`,
              until: Date.now() + 3000,
            };
            e.preventDefault();
            return;
          }
          editorCheckpointDeleteConfirmRef.current = null;
          const removedLabel = cps[idx].label;
          const merged = cps.filter((_, i) => i !== idx);
          merged.forEach((cp, i) => { cp.label = `CP${i + 1}`; });
          editorCustomCheckpointsRef.current = merged;
          editorCheckpointIdxRef.current = -1;
          fetch('/__editor/save-level-patch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ checkpoints: editorCustomCheckpointsRef.current }),
          }).then(() => {
            editorCopiedMsgRef.current = { text: `✓ ${removedLabel} REMOVIDO (restaram ${merged.length})`, until: Date.now() + 3000 };
          }).catch(() => {
            editorCopiedMsgRef.current = { text: `⚠ ${removedLabel} removido localmente (erro ao salvar)`, until: Date.now() + 3000 };
          });
          e.preventDefault();
          return;
        }
      }

      const selIdx = editorSelectedIdxRef.current;
      const platforms = platformsRef.current;

      if (e.detail >= 2) {
        let emptyIdx = -1;
        for (let _i = platforms.length - 1; _i >= 0; _i--) {
          const _p = platforms[_i];
          if (_p.type === 'ground') continue;
          if (isEditorPointInsidePlatform(wx, wy, _p)) { emptyIdx = _i; break; }
        }
        if (emptyIdx < 0 && resetEditorTestSnapshot()) {
          e.preventDefault();
          return;
        }
      }

      // ── Editor de pose do Horácio (alças de resize/espelhar de QUALQUER pose exibida) ──
      {
        const pp = gsRef.current!.player;
        const g = lastPlayerGeomRef.current;
        // drawPlayer() retorna destX/destY/anchorX em espaço de TELA (já subtraindo a
        // câmera internamente), enquanto wx/wy aqui são em espaço de MUNDO. Convertendo
        // o clique para tela evita que a seleção quebre quando a câmera está longe de 0.
        const pcx = wx - editorCamXRef.current;
        const pcy = wy - editorCamYRef.current;
        const poseCopyText = (poseKey: PlayerPoseKey, dw: number, dh: number, flip: boolean, ox?: number, oy?: number) =>
          `[${PLAYER_POSE_LABELS[poseKey]}]  largura:${Math.round(dw)}  altura:${Math.round(dh)}  ox:${Math.round(ox ?? 0)}  oy:${Math.round(oy ?? 0)}  espelhado:${flip ? 'sim' : 'não'}`;
        const PHANDLE_R = 10;

        // 1) Alças/botões da pose JÁ selecionada têm prioridade máxima (só se for a pose ativa agora)
        const selKey = editorAttachedSpriteSelectedRef.current;
        if (selKey && g && g.poseKey === selKey) {
          const { dw, dh, anchorX, destX, destY } = g;
          const disp = poseDisplayOverridesRef.current[selKey];
          const resetBtnX = anchorX - 26;
          const resetBtnY = destY + dh + 10;
          const flipBtnX = anchorX + 30;
          const flipBtnY = resetBtnY;
          if (pcx >= resetBtnX && pcx <= resetBtnX + 52 && pcy >= resetBtnY && pcy <= resetBtnY + 16) {
            poseDisplayOverridesRef.current[selKey] = { dw: null, dh: null, flip: false, ox: 0, oy: 0 };
            savePoseOverridesToPatch();
            editorCopiedMsgRef.current = { text: `↺ ${PLAYER_POSE_LABELS[selKey]} RESETADO`, until: Date.now() + 2000 };
            return;
          }
          if (pcx >= flipBtnX && pcx <= flipBtnX + 40 && pcy >= flipBtnY && pcy <= flipBtnY + 16) {
            const newDisp = { ...disp, flip: !disp.flip };
            poseDisplayOverridesRef.current[selKey] = newDisp;
            savePoseOverridesToPatch();
            copyPlatText(poseCopyText(selKey, dw, dh, newDisp.flip, disp.ox, disp.oy), newDisp.flip ? `↔ ${PLAYER_POSE_LABELS[selKey]} ESPELHADO` : `↔ ${PLAYER_POSE_LABELS[selKey]} NORMAL`);
            return;
          }
          const handles: { mode: PlayerSpriteDrag['mode']; hx: number; hy: number; cornerSignX?: number; cornerSignY?: number }[] = [
            { mode: 'resize-left',   hx: destX,        hy: destY + dh / 2 },
            { mode: 'resize-right',  hx: destX + dw,   hy: destY + dh / 2 },
            { mode: 'resize-top',    hx: anchorX,      hy: destY },
            { mode: 'resize-bottom', hx: anchorX,      hy: destY + dh },
            // 4 cantos — escala uniforme (proporção travada), cada canto com seu sinal
            { mode: 'resize-corner', hx: destX + dw, hy: destY,      cornerSignX:  1, cornerSignY: -1 }, // sup-dir
            { mode: 'resize-corner', hx: destX,      hy: destY,      cornerSignX: -1, cornerSignY: -1 }, // sup-esq
            { mode: 'resize-corner', hx: destX + dw, hy: destY + dh, cornerSignX:  1, cornerSignY:  1 }, // inf-dir
            { mode: 'resize-corner', hx: destX,      hy: destY + dh, cornerSignX: -1, cornerSignY:  1 }, // inf-esq
          ];
          for (const h of handles) {
            if (Math.abs(pcx - h.hx) <= PHANDLE_R && Math.abs(pcy - h.hy) <= PHANDLE_R) {
              // startWX/startWY continuam em espaço de MUNDO (wx/wy) pois o drag calcula
              // deltas por subtração — o espaço não importa desde que seja consistente.
              editorPlayerSpriteDragRef.current = { mode: h.mode, startWX: wx, startWY: wy, origDW: dw, origDH: dh, origOX: disp.ox ?? 0, origOY: disp.oy ?? 0, target: selKey, cornerSignX: h.cornerSignX, cornerSignY: h.cornerSignY };
              return;
            }
          }
          // Clique dentro do corpo da pose já selecionada → inicia arrastar posição (ox/oy)
          if (pcx >= destX && pcx <= destX + dw && pcy >= destY && pcy <= destY + dh) {
            editorPlayerSpriteDragRef.current = { mode: 'move', startWX: wx, startWY: wy, origDW: dw, origDH: dh, origOX: disp.ox ?? 0, origOY: disp.oy ?? 0, target: selKey };
            return;
          }
        }

        // 2) Clique dentro da bounding box da pose atualmente exibida (com margem de
        //    tolerância) → seleciona ela. Esse é o ÚNICO jeito de selecionar o Horácio
        //    no editor agora — o antigo "corpo lógico" (hitbox de física) foi removido
        //    porque gerava um painel de informações redundante e concorria com a pose.
        const POSE_CLICK_MARGIN = 14;
        if (
          g &&
          pcx >= g.destX - POSE_CLICK_MARGIN && pcx <= g.destX + g.dw + POSE_CLICK_MARGIN &&
          pcy >= g.destY - POSE_CLICK_MARGIN && pcy <= g.destY + g.dh + POSE_CLICK_MARGIN
        ) {
          editorAttachedSpriteSelectedRef.current = g.poseKey;
          editorHoracioBodySelectedRef.current = false;
          editorSelectedIdxRef.current = -1;
          editorSelectedIndicesRef.current = new Set();
          const disp = poseDisplayOverridesRef.current[g.poseKey];
          copyPlatText(poseCopyText(g.poseKey, g.dw, g.dh, !!disp?.flip, disp?.ox, disp?.oy), `✓ COPIADO: ${PLAYER_POSE_LABELS[g.poseKey]}`);
          return;
        }

        // Clique em outro lugar deseleciona a pose ativa
        if (editorAttachedSpriteSelectedRef.current) {
          editorAttachedSpriteSelectedRef.current = null;
          editorPlayerSpriteDragRef.current = null;
        }
        void pp;
      }

      // ── Volume do Horácio (slider no painel lateral) ──────────────────────
      if (editorAttachedSpriteSelectedRef.current !== null && gsRef.current) {
        const _hp = gsRef.current.player;
        const _hsx = _hp.x - editorCamXRef.current;
        const _hsy = _hp.y - editorCamYRef.current;
        const _hl = getHoracioVolumePanelLayout(_hsx, _hsy, PLAYER_W);
        const _hScreenX = wx - editorCamXRef.current;
        const _hScreenY = wy - editorCamYRef.current;
        if (
          _hScreenX >= _hl.volTrackX - 4 && _hScreenX <= _hl.volTrackX + _hl.volTrackW + 4 &&
          _hScreenY >= _hl.volTrackY - 8 && _hScreenY <= _hl.volTrackY + 8
        ) {
          const frac = Math.min(1, Math.max(0, (_hScreenX - _hl.volTrackX) / _hl.volTrackW));
          const rounded = Math.round(frac * 100) / 100;
          horacioVolumeRef.current = rounded;
          npcVolumesRef.current[-1] = rounded;
          try { localStorage.setItem('pursuit_npc_volumes', JSON.stringify(npcVolumesRef.current)); } catch { /* ignore */ }
          persistNpcVolumes(npcVolumesRef.current);
          horacioVolumeDragRef.current = { trackX: _hl.volTrackX, trackW: _hl.volTrackW, trackY: _hl.volTrackY };
          return;
        }
      }

      // ── Volume individual do NPC selecionado (slider no painel) ──────────
      {
        const selByIdx = editorBystanderSelectedIdxRef.current;
        if (selByIdx >= 0) {
          const byList = gsRef.current!.bystanders;
          const b = byList[selByIdx];
          if (b && b.state !== 'dead') {
            const sheet = b.spriteId === 1 ? bystander1ImgRef.current
                        : b.spriteId === 2 ? bystander2ImgRef.current
                        : b.spriteId === 3 ? bystander3ImgRef.current
                        : bystander4ImgRef.current;
            if (sheet && sheet.complete && sheet.naturalWidth > 0) {
              const frameW = Math.floor(sheet.naturalWidth / 3);
              const frameH = sheet.naturalHeight;
              const isNewSprite = b.spriteId === 3 || b.spriteId === 4;
              const isSit = b.state === 'sit';
              const displayH = isNewSprite ? 158 : (isSit ? 175 : 166);
              const displayW = Math.round(displayH * (frameW / frameH));
              const layout = getBystanderPanelLayout(b, displayW, editorCamXRef.current);
              const screenX = wx - editorCamXRef.current;
              if (
                screenX >= layout.volTrackX - 4 && screenX <= layout.volTrackX + layout.volTrackW + 4 &&
                wy >= layout.volTrackY - 8 && wy <= layout.volTrackY + 8
              ) {
                const frac = Math.min(1, Math.max(0, (screenX - layout.volTrackX) / layout.volTrackW));
                const rounded = Math.round(frac * 100) / 100;
                b.sfxVolume = rounded;
                npcVolumesRef.current[selByIdx] = rounded;
                try { localStorage.setItem('pursuit_npc_volumes', JSON.stringify(npcVolumesRef.current)); } catch { /* ignore */ }
                persistNpcVolumes(npcVolumesRef.current);
                npcVolumeDragRef.current = { bystander: b, index: selByIdx, trackX: layout.volTrackX, trackW: layout.volTrackW, trackY: layout.volTrackY };
                return;
              }
            }
          }
        }
      }

      // ── Figurantes (bystanders) selecionáveis no editor ──────────────────
      {
        const byList = gsRef.current!.bystanders;
        let hitBystanderIdx = -1;
        for (let bi = byList.length - 1; bi >= 0; bi--) {
          const b = byList[bi];
          if (b.state === 'dead') continue;
          const sheet = b.spriteId === 1 ? bystander1ImgRef.current
                      : b.spriteId === 2 ? bystander2ImgRef.current
                      : b.spriteId === 3 ? bystander3ImgRef.current
                      : bystander4ImgRef.current;
          if (!sheet || !sheet.complete || sheet.naturalWidth === 0) continue;
          const frameW = Math.floor(sheet.naturalWidth / 3);
          const frameH = sheet.naturalHeight;
          const isNewSprite = b.spriteId === 3 || b.spriteId === 4;
          const isSit = b.state === 'sit';
          const displayH = isNewSprite ? 158 : (isSit ? 175 : 166);
          const displayW = Math.round(displayH * (frameW / frameH));
          const NPC_FOOT_OFFSET = isNewSprite ? 26 : (isSit ? (b.spriteId === 1 ? 47 : 36) : 26);
          const bx = b.x;
          const bTop = GROUND_Y + NPC_FOOT_OFFSET - displayH;
          if (wx >= bx && wx <= bx + displayW && wy >= bTop && wy <= bTop + displayH) {
            hitBystanderIdx = bi;
            break;
          }
        }
        if (hitBystanderIdx >= 0) {
          editorBystanderSelectedIdxRef.current = hitBystanderIdx;
          editorSelectedIdxRef.current = -1;
          editorSelectedIndicesRef.current = new Set();
          editorHoracioBodySelectedRef.current = false;
          editorAttachedSpriteSelectedRef.current = null;
          const b = byList[hitBystanderIdx];
          const names = ['', 'HOMEM DE TOCA', 'BARBUDO', 'IDOSO', 'MULHER'];
          editorCopiedMsgRef.current = { text: `✓ SELECIONADO: ${names[b.spriteId]}  x:${Math.round(b.x)}  y:${Math.round(b.y)}`, until: Date.now() + 2500 };
          return;
        } else if (editorBystanderSelectedIdxRef.current >= 0) {
          editorBystanderSelectedIdxRef.current = -1;
        }
      }

      // Check handle hits on currently selected object first
      if (selIdx >= 0 && selIdx < platforms.length) {
        const p = platforms[selIdx];
        const hits = getPlatformCollisionRects(p);
        const selectedHitIdx = Math.max(0, Math.min(editorCollisionBoxIdxRef.current, hits.length - 1));
        const hit = hits[selectedHitIdx] ?? getPlatformCollisionRect(p);
        const editRect = editorCollisionModeRef.current
          ? hit
          : getPlatformEditRect(p);
        const rightHX = editRect.x + editRect.w;
        const rightHY = editRect.y + editRect.h / 2;
        const leftHX = editRect.x;
        const leftHY = editRect.y + editRect.h / 2;
        const topHX = editRect.x + editRect.w / 2;
        const topHY = editRect.y;
        const bottomHX = editRect.x + editRect.w / 2;
        const bottomHY = editRect.y + editRect.h;
        const cornerHX = editRect.x + editRect.w;
        const cornerHY = editRect.y;
        const rotateHX = editRect.x + editRect.w / 2;
        const rotateHY = editRect.y - 28;
        const origText = platCoordText(p);

        // Duplicate button hit (world-space, right side of object)
        const dupBtnX = editRect.x + editRect.w + 14;
        const dupBtnY = editRect.y + editRect.h / 2 - 24;
        const selectedDupCount = editorSelectedIndicesRef.current.has(selIdx) ? Math.max(1, editorSelectedIndicesRef.current.size) : 1;
        const dupBtnW = selectedDupCount > 1 ? 78 : 62;
        const dupBtnH = 22;
        const collisionBtnX = dupBtnX;
        const collisionBtnY = dupBtnY + 26;
        const collisionBtnW = 82;
        const collisionBtnH = 22;
        const addBoxBtnX = dupBtnX;
        const addBoxBtnY = collisionBtnY + 26;
        const addBoxBtnW = 82;
        const addBoxBtnH = 22;
        if (wx >= dupBtnX && wx <= dupBtnX + dupBtnW && wy >= dupBtnY && wy <= dupBtnY + dupBtnH) {
          pushEditorHistory();
          const selectedGroup = Array.from(editorSelectedIndicesRef.current)
            .filter((idx) => idx >= 0 && idx < platforms.length && platforms[idx].type !== 'ground')
            .sort((a, b) => a - b);

          if (selectedGroup.length > 1 && selectedGroup.includes(selIdx)) {
            const groupMinX = Math.min(...selectedGroup.map((idx) => platforms[idx].x));
            const groupMaxX = Math.max(...selectedGroup.map((idx) => platforms[idx].x + platforms[idx].w));
            const offsetX = Math.max(1, groupMaxX - groupMinX);
            const newIndices: number[] = [];

            selectedGroup.forEach((idx) => {
              const original = platforms[idx];
              const copy = { ...original, x: original.x + offsetX };
              if (original.collisionBoxes) copy.collisionBoxes = original.collisionBoxes.map((box) => ({ ...box, slopeTop: box.slopeTop ? { ...box.slopeTop } : undefined }));
              platforms.push(copy);
              newIndices.push(platforms.length - 1);
            });

            editorSelectedIndicesRef.current = new Set(newIndices);
            editorSelectedIdxRef.current = newIndices[0] ?? selIdx;
            editorCollisionBoxIdxRef.current = 0;

            const leaderIdx = newIndices[0];
            if (leaderIdx !== undefined) {
              const leader = platforms[leaderIdx];
              const preSnapX = leader.x;
              const preSnapY = leader.y;
              const ignoredForSnap = new Set(newIndices);
              snapEditorPlatform(leader, leaderIdx, ignoredForSnap);
              const snapDx = leader.x - preSnapX;
              const snapDy = leader.y - preSnapY;
              if (snapDx !== 0 || snapDy !== 0) {
                newIndices.forEach((ni) => {
                  if (ni === leaderIdx) return;
                  const gp = platforms[ni];
                  if (!gp) return;
                  gp.x = Math.round(gp.x + snapDx);
                  gp.y = Math.round(gp.y + snapDy);
                });
              }
            }

            // Invalida grade espacial para o visual aparecer imediatamente
            spatialGridSourceRef.current = null;
            saveSprites(platforms);
            // Centraliza câmera no grupo duplicado
            const leaderCopy = platforms[newIndices[0] ?? 0];
            if (leaderCopy) {
              editorCamXRef.current = Math.max(0, leaderCopy.x + leaderCopy.w / 2 - CANVAS_W / 2);
            }
            copyPlatText(platCoordText(platforms[editorSelectedIdxRef.current]), `✓ GRUPO DUPLICADO: ${newIndices.length} OBJETOS`);
            return;
          }

          const copy = { ...p, x: p.x + p.w };
          if (p.collisionBoxes) copy.collisionBoxes = p.collisionBoxes.map((box) => ({ ...box, slopeTop: box.slopeTop ? { ...box.slopeTop } : undefined }));
          platforms.push(copy);
          // Invalida grade espacial para o visual aparecer imediatamente
          spatialGridSourceRef.current = null;
          saveSprites(platforms);
          const newIdx = platforms.length - 1;
          snapEditorPlatform(copy, newIdx);
          editorSelectedIndicesRef.current = new Set([newIdx]);
          editorSelectedIdxRef.current = newIdx;
          editorCollisionBoxIdxRef.current = 0;
          // Centraliza câmera no duplicado para ficar visível
          editorCamXRef.current = Math.max(0, copy.x + copy.w / 2 - CANVAS_W / 2);
          const text = platCoordText(copy);
          copyPlatText(text, `✓ DUPLICADO: ${text}`);
          return;
        }
        if (wx >= collisionBtnX && wx <= collisionBtnX + collisionBtnW && wy >= collisionBtnY && wy <= collisionBtnY + collisionBtnH) {
          editorCollisionModeRef.current = !editorCollisionModeRef.current;
          if (editorCollisionModeRef.current) {
            ensurePlatformCollisionBoxes(p);
            editorCollisionBoxIdxRef.current = Math.max(0, Math.min(editorCollisionBoxIdxRef.current, (p.collisionBoxes?.length ?? 1) - 1));
            copyPlatText(platCoordText(p), '✓ MODO HITBOX — ALT+clique escolhe caixa, +BOX cria outra');
          } else {
            copyPlatText(platCoordText(p), '✓ MODO OBJETO — alças voltaram ao sprite');
          }
          return;
        }
        if (editorCollisionModeRef.current && wx >= addBoxBtnX && wx <= addBoxBtnX + addBoxBtnW && wy >= addBoxBtnY && wy <= addBoxBtnY + addBoxBtnH) {
          editorCollisionBoxIdxRef.current = addPlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
          const text = platCoordText(p);
          copyPlatText(text, `✓ BOX ${editorCollisionBoxIdxRef.current + 1} ADICIONADA`);
          return;
        }
        const removeBoxBtnX = dupBtnX;
        const removeBoxBtnY = addBoxBtnY + 26;
        const removeBoxBtnW = 82;
        const removeBoxBtnH = 22;
        if (editorCollisionModeRef.current && wx >= removeBoxBtnX && wx <= removeBoxBtnX + removeBoxBtnW && wy >= removeBoxBtnY && wy <= removeBoxBtnY + removeBoxBtnH) {
          editorCollisionBoxIdxRef.current = removePlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
          const hasBoxes = (p.collisionBoxes?.length ?? 0) > 0;
          if (!hasBoxes) editorCollisionModeRef.current = false;
          copyPlatText(platCoordText(p), hasBoxes ? `✓ BOX REMOVIDA` : `✓ COLISÃO RESETADA`);
          return;
        }

        // Slope toggle button
        const slopeBtnX = dupBtnX;
        const slopeBtnY = removeBoxBtnY + 26;
        const slopeBtnW = 82;
        const slopeBtnH = 22;
        if (editorCollisionModeRef.current && wx >= slopeBtnX && wx <= slopeBtnX + slopeBtnW && wy >= slopeBtnY && wy <= slopeBtnY + slopeBtnH) {
          pushEditorHistory();
          const box = ensurePlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
          if (box.slopeTop) {
            delete box.slopeTop;
            copyPlatText(platCoordText(p), '✓ SLOPE REMOVIDO DA HITBOX');
          } else {
            box.slopeTop = { left: box.h, right: 0 };
            copyPlatText(platCoordText(p), '✓ SLOPE ADICIONADO — arraste os losangos laranja');
          }
          return;
        }

        // ── Botão DELETAR objeto selecionado (fora do collision mode) ───
        {
          const delBtnX = dupBtnX;
          const delBtnY = dupBtnY + 52; // = hitBtnY + 26
          const delBtnW = 82;
          const delBtnH = 22;
          if (!editorCollisionModeRef.current && wx >= delBtnX && wx <= delBtnX + delBtnW && wy >= delBtnY && wy <= delBtnY + delBtnH) {
            deleteEditorSelectedObjects();
            return;
          }

          // ── Botão SALVAR NA GALERIA ──
          const isSprite = p.type === 'sprite' && !!p.customSpriteName;
          const spriteAlreadyInGallery = isSprite && galleryServerNamesRef.current.has(p.customSpriteName!);
          const typeAlreadyInGallery = !isSprite && galleryObjectTypesRef.current.has(p.type);
          const alreadyInGallery = isSprite ? spriteAlreadyInGallery : typeAlreadyInGallery;
          const isStairPlat = !!(p as any)._stair;
          if (!editorCollisionModeRef.current && p.type !== 'ground' && !alreadyInGallery) {
            const galBtnX = delBtnX;
            const galBtnY = delBtnY + 26;
            const galBtnW = 82;
            const galBtnH = 22;
            if (wx >= galBtnX && wx <= galBtnX + galBtnW && wy >= galBtnY && wy <= galBtnY + galBtnH) {
              saveToGallery(p);
              return;
            }
          }

          // ── Botão ↔ INVERTER (só para plataformas _stair) — abaixo da galeria ──
          if (!editorCollisionModeRef.current && isStairPlat) {
            const flipBtnX = delBtnX;
            const flipBtnY = delBtnY + 52;
            const flipBtnW = 82;
            const flipBtnH = 22;
            if (wx >= flipBtnX && wx <= flipBtnX + flipBtnW && wy >= flipBtnY && wy <= flipBtnY + flipBtnH) {
              pushEditorHistory();
              (p as any).flipX = !(p as any).flipX;
              copyPlatText(platCoordText(p), (p as any).flipX ? '↔ ESCADA INVERTIDA' : '↔ ESCADA NORMAL');
              return;
            }
          }

        }

        // Slope handles (diamond, laranja) — somente em modo colisão
        if (editorCollisionModeRef.current && hit.slopeTop) {
          const slopeHitRadius = 10;
          const sLX = hit.x, sLY = hit.y + hit.slopeTop.left;
          const sRX = hit.x + hit.w, sRY = hit.y + hit.slopeTop.right;
          if (Math.abs(wx - sLX) <= slopeHitRadius && Math.abs(wy - sLY) <= slopeHitRadius) {
            ensurePlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
            editorPendingHistoryRef.current = snapshotPlatforms();
            editorDragRef.current = { ...makeEditorDrag(p, 'slope-left', wx, wy, origText), origSlopeLeft: hit.slopeTop.left, origSlopeRight: hit.slopeTop.right };
            return;
          }
          if (Math.abs(wx - sRX) <= slopeHitRadius && Math.abs(wy - sRY) <= slopeHitRadius) {
            ensurePlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
            editorPendingHistoryRef.current = snapshotPlatforms();
            editorDragRef.current = { ...makeEditorDrag(p, 'slope-right', wx, wy, origText), origSlopeLeft: hit.slopeTop.left, origSlopeRight: hit.slopeTop.right };
            return;
          }
        }

        if (editorCollisionModeRef.current && !e.shiftKey) {
          const boxHit = getPlatformCollisionRects(p)
            .map((box, idx) => ({ box, idx }))
            .filter(({ box }) => wx >= box.x && wx <= box.x + box.w && wy >= box.y && wy <= box.y + box.h)
            .sort((a, b) => (a.box.w * a.box.h) - (b.box.w * b.box.h))[0];
          if (boxHit && boxHit.idx !== selectedHitIdx) {
            editorCollisionBoxIdxRef.current = boxHit.idx;
            copyPlatText(platCoordText(p), `✓ BOX ${boxHit.idx + 1} SELECIONADA`);
            return;
          }
        }

        if (!editorCollisionModeRef.current && hitHandle(wx, wy, rotateHX, rotateHY)) {
          editorPendingHistoryRef.current = snapshotPlatforms();
          editorDragRef.current = makeEditorDrag(p, 'rotate', wx, wy, origText);
          return;
        }

        if (hitHandle(wx, wy, cornerHX, cornerHY)) {
          if (editorCollisionModeRef.current) ensurePlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
          editorDragRef.current = makeEditorDrag(p, 'resize-corner', wx, wy, origText, e.shiftKey);
          return;
        }
        if (hitHandle(wx, wy, rightHX, rightHY)) {
          if (editorCollisionModeRef.current) ensurePlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
          editorDragRef.current = makeEditorDrag(p, 'resize-right', wx, wy, origText, e.shiftKey);
          return;
        }
        if (hitHandle(wx, wy, leftHX, leftHY)) {
          if (editorCollisionModeRef.current) ensurePlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
          editorDragRef.current = makeEditorDrag(p, 'resize-left', wx, wy, origText, e.shiftKey);
          return;
        }
        {
          // Para plataformas finas (h < 4×HANDLE_R), reduz a penetração interna dos
          // handles top/bottom para garantir zona de corpo acessível (~h/2 livre).
          const topInnerR = Math.min(HANDLE_R, editRect.h / 4);
          const bottomInnerR = Math.min(HANDLE_R, editRect.h / 4);
          if (Math.abs(wx - topHX) <= HANDLE_R && wy >= topHY - HANDLE_R && wy <= topHY + topInnerR) {
            if (editorCollisionModeRef.current) ensurePlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
            editorDragRef.current = makeEditorDrag(p, 'resize-top', wx, wy, origText, e.shiftKey);
            return;
          }
          if (Math.abs(wx - bottomHX) <= HANDLE_R && wy >= bottomHY - bottomInnerR && wy <= bottomHY + HANDLE_R) {
            if (editorCollisionModeRef.current) ensurePlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
            editorDragRef.current = makeEditorDrag(p, 'resize-bottom', wx, wy, origText, e.shiftKey);
            return;
          }
        }
        // Hit body of selected → start move drag
        if (editorCollisionModeRef.current
          ? isEditorPointInsideCollision(wx, wy, p)
          : (wx >= editRect.x && wx <= editRect.x + editRect.w && wy >= editRect.y && wy <= editRect.y + editRect.h)
        ) {
          if (editorCollisionModeRef.current) ensurePlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
          editorPendingHistoryRef.current = snapshotPlatforms();
          editorDragRef.current = makeEditorDrag(p, 'move', wx, wy, origText);
          if (editorSelectedIndicesRef.current.size > 1 && editorSelectedIndicesRef.current.has(selIdx)) {
            editorDragRef.current.origGroupPositions = [...editorSelectedIndicesRef.current]
              .filter(i => i !== selIdx && i >= 0 && i < platforms.length && platforms[i].type !== 'ground')
              .map(i => ({ idx: i, origX: platforms[i].x, origY: platforms[i].y }));
          }
          return;
        }
      }

      // Hit a different platform → select or multi-select it
      let idx = -1;
      for (let _i = platforms.length - 1; _i >= 0; _i--) {
        const _p = platforms[_i];
        if (_p.type === 'ground') continue;
        if (isEditorPointInsidePlatform(wx, wy, _p)) { idx = _i; break; }
      }
      if (idx >= 0) {
        if (e.shiftKey) {
          // Toggle platform in/out of multi-selection
          if (editorSelectedIndicesRef.current.has(idx)) {
            editorSelectedIndicesRef.current.delete(idx);
            if (editorSelectedIdxRef.current === idx) {
              editorSelectedIdxRef.current = [...editorSelectedIndicesRef.current][0] ?? -1;
            }
          } else {
            editorSelectedIndicesRef.current.add(idx);
            editorSelectedIdxRef.current = idx;
            editorCollisionModeRef.current = false;
            editorCollisionBoxIdxRef.current = 0;
          }
          const indices = [...editorSelectedIndicesRef.current];
          const texts = indices.map(i => platCoordText(platforms[i])).join(',\n');
          const msg = indices.length === 1 ? `✓ SELECIONADO: ${platCoordText(platforms[indices[0]])}` : `✓ ${indices.length} SELECIONADOS`;
          copyPlatText(texts, msg);
        } else if (editorSelectedIndicesRef.current.has(idx) && editorSelectedIndicesRef.current.size > 1) {
          // Clique em membro do grupo → arrastar grupo inteiro sem mudar seleção
          editorSelectedIdxRef.current = idx;
          const clickedP = platforms[idx];
          editorPendingHistoryRef.current = snapshotPlatforms();
          const newDrag = makeEditorDrag(clickedP, 'move', wx, wy, platCoordText(clickedP));
          newDrag.origGroupPositions = [...editorSelectedIndicesRef.current]
            .filter(i => i !== idx && i >= 0 && i < platforms.length && platforms[i].type !== 'ground')
            .map(i => ({ idx: i, origX: platforms[i].x, origY: platforms[i].y }));
          editorDragRef.current = newDrag;
        } else {
          // Seleção normal — limpa multi, seleciona só este
          editorSelectedIdxRef.current = idx;
          editorSelectedIndicesRef.current = new Set([idx]);
          editorCollisionModeRef.current = false;
          editorCollisionBoxIdxRef.current = 0;
          const p = platforms[idx];
          const text = platCoordText(p);
          copyPlatText(text, `✓ SELECIONADO: ${text}`);
          editorPendingHistoryRef.current = snapshotPlatforms();
          editorDragRef.current = makeEditorDrag(p, 'move', wx, wy, text);
        }
      } else {
        if (!e.shiftKey) {
          // Click on empty space: clear selection and start marquee
          editorSelectedIdxRef.current = -1;
          editorSelectedIndicesRef.current = new Set();
          editorCollisionModeRef.current = false;
          editorCollisionBoxIdxRef.current = 0;
          editorMarqueeRef.current = { startWX: wx, startWY: wy, endWX: wx, endWY: wy };
        }
      }
    };

    const onCanvasMiddleMove = (e: MouseEvent) => {
      if (!middleDragging) return;
      const gs = gsRef.current;
      if (!gs || gs.gamePhase !== 'editor') { middleDragging = false; return; }
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = CANVAS_W / rect.width;
      const scaleY = CANVAS_H / rect.height;
      const dx = (e.clientX - middleLastX) * scaleX;
      const dy = (e.clientY - middleLastY) * scaleY;
      middleLastX = e.clientX;
      middleLastY = e.clientY;
      editorCamXRef.current = Math.max(0, editorCamXRef.current - dx);
      editorCamYRef.current = Math.max(-4000, Math.min(300, editorCamYRef.current - dy));
    };

    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 1) {
        middleDragging = false;
        if (canvasRef.current) canvasRef.current.style.cursor = '';
        return;
      }
      if (e.button !== 0) return;
      if (musicVolumeDragRef.current) {
        musicVolumeDragRef.current = false;
        return;
      }
      if (sfxCategoryVolumeDragRef.current) {
        sfxCategoryVolumeDragRef.current = null;
        return;
      }
      if (horacioVolumeDragRef.current) {
        horacioVolumeDragRef.current = null;
        return;
      }
      if (npcVolumeDragRef.current) {
        npcVolumeDragRef.current = null;
        return;
      }

      // Finalizar marquee de seleção
      const marquee = editorMarqueeRef.current;
      if (marquee) {
        editorMarqueeRef.current = null;
        const mx1 = Math.min(marquee.startWX, marquee.endWX);
        const mx2 = Math.max(marquee.startWX, marquee.endWX);
        const my1 = Math.min(marquee.startWY, marquee.endWY);
        const my2 = Math.max(marquee.startWY, marquee.endWY);
        if (mx2 - mx1 > 4 || my2 - my1 > 4) {
          const selected = new Set<number>();
          platformsRef.current.forEach((p, i) => {
            if (p.type === 'ground') return;
            if (p.x < mx2 && p.x + p.w > mx1 && p.y < my2 && p.y + p.h > my1) {
              selected.add(i);
            }
          });
          editorSelectedIndicesRef.current = selected;
          editorSelectedIdxRef.current = [...selected][0] ?? -1;
          if (selected.size > 0) {
            const texts = [...selected].map(i => platCoordText(platformsRef.current[i])).join(',\n');
            const msg = selected.size === 1
              ? `✓ SELECIONADO: ${platCoordText(platformsRef.current[[...selected][0]])}`
              : `✓ ${selected.size} SELECIONADOS`;
            copyPlatText(texts, msg);
          }
        }
        return;
      }

      // Salvar config do sprite se estava dragando alça ou corpo da pose
      if (editorPlayerSpriteDragRef.current) {
        const draggedTarget = editorPlayerSpriteDragRef.current.target ?? 'ladder';
        editorPlayerSpriteDragRef.current = null;
        if (canvasRef.current) canvasRef.current.style.cursor = '';
        savePoseOverridesToPatch();
        if (draggedTarget === 'kongVaultStart') {
          editorCopiedMsgRef.current = { text: '✓ KONG VAULT (INÍCIO) SALVO', until: Date.now() + 2000 };
        } else if (draggedTarget === 'kongVaultAir') {
          editorCopiedMsgRef.current = { text: '✓ KONG VAULT (AR) SALVO', until: Date.now() + 2000 };
        } else if (draggedTarget === 'ladder') {
          editorCopiedMsgRef.current = { text: '✓ SPRITE ESCADA SALVO', until: Date.now() + 2000 };
        } else {
          editorCopiedMsgRef.current = { text: '✓ POSE SALVA', until: Date.now() + 2000 };
        }
        return;
      }

      const drag = editorDragRef.current;
      if (!drag) return;
      editorDragRef.current = null;
      if (drag.hasMoved) {
        // Commit pending history snapshot (tirado antes do drag começar)
        if (editorPendingHistoryRef.current) {
          editorUndoStackRef.current.push(editorPendingHistoryRef.current);
          if (editorUndoStackRef.current.length > 50) editorUndoStackRef.current.shift();
          editorRedoStackRef.current = [];
        }
        // Bake crop into real platform dimensions so the bounding box shrinks correctly
        if (drag.editingCrop) {
          const p = platformsRef.current[editorSelectedIdxRef.current];
          if (p) {
            const cl = Math.max(0, Math.min(p.cropLeft ?? 0, p.w - 6));
            const cr = Math.max(0, Math.min(p.cropRight ?? 0, p.w - cl - 6));
            const ct = Math.max(0, Math.min(p.cropTop ?? 0, p.h - 6));
            const cb = Math.max(0, Math.min(p.cropBottom ?? 0, p.h - ct - 6));
            p.x += cl;
            p.y += ct;
            p.w = Math.max(6, p.w - cl - cr);
            p.h = Math.max(6, p.h - ct - cb);
            p.cropLeft = 0;
            p.cropTop = 0;
            p.cropRight = 0;
            p.cropBottom = 0;
          }
        }
        const p = platformsRef.current[editorSelectedIdxRef.current];
        if (p) {
          const newText = platCoordText(p);
          const clipText = `ANTIGO: ${drag.origText}\nNOVO:   ${newText}`;
          copyPlatText(clipText, `✓ ATUALIZADO — cole aqui e diga "atualizar"`);
        }
        saveSprites(platformsRef.current);
      }
      editorPendingHistoryRef.current = null;
    };

    const onCanvasWheel = (e: WheelEvent) => {
      const gs = gsRef.current;
      if (!gs) return;
      // Modo de jogo: scroll move câmera Y livremente para ver qualquer altura
      if (gs.gamePhase === 'playing') {
        e.preventDefault();
        const factor = e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? 300 : 1;
        playCamFreeYRef.current = Math.max(-4000, Math.min(300,
          playCamFreeYRef.current + e.deltaY * factor * 0.8
        ));
        return;
      }
      if (gs.gamePhase !== 'editor' || editorTestModeRef.current) return;
      e.preventDefault();
      const factor = e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? 300 : 1;
      if (e.shiftKey) {
        const dx = e.deltaY * factor * 0.5;
        editorCamXRef.current = Math.max(0, editorCamXRef.current + dx);
      } else {
        const dy = e.deltaY * factor * 0.5;
        editorCamYRef.current = Math.max(-4000, Math.min(300, editorCamYRef.current + dy));
      }
    };

    const cvs = canvasRef.current;
    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      // ── Stamp Copy (estilo CorelDraw): clique direito durante drag de move ──
      const drag = editorDragRef.current;
      if (drag && drag.mode === 'move' && drag.hasMoved) {
        const platforms = platformsRef.current;
        const selIdx = editorSelectedIdxRef.current;

        // 1. Snapshot para undo (estado antes do stamp)
        const snapshot = platforms.map(p => ({
          ...p,
          collisionBoxes: p.collisionBoxes ? p.collisionBoxes.map(b => ({
            ...b,
            slopeTop: b.slopeTop ? { ...b.slopeTop } : undefined,
          })) : undefined,
        })) as Platform[];
        editorUndoStackRef.current.push(snapshot);
        if (editorUndoStackRef.current.length > 50) editorUndoStackRef.current.shift();
        editorRedoStackRef.current = [];

        // 2. Criar cópias na posição atual (arrastada)
        const newIndices: number[] = [];
        // Cópia do objeto primário
        if (selIdx >= 0 && selIdx < platforms.length) {
          const orig = platforms[selIdx];
          const copy: Platform = {
            ...orig,
            collisionBoxes: orig.collisionBoxes ? orig.collisionBoxes.map(b => ({
              ...b,
              slopeTop: b.slopeTop ? { ...b.slopeTop } : undefined,
            })) : undefined,
          };
          platforms.push(copy);
          newIndices.push(platforms.length - 1);
        }
        // Cópias dos objetos do grupo
        for (const entry of drag.origGroupPositions) {
          const orig = platforms[entry.idx];
          if (orig) {
            const copy: Platform = {
              ...orig,
              collisionBoxes: orig.collisionBoxes ? orig.collisionBoxes.map(b => ({
                ...b,
                slopeTop: b.slopeTop ? { ...b.slopeTop } : undefined,
              })) : undefined,
            };
            platforms.push(copy);
            newIndices.push(platforms.length - 1);
          }
        }

        // 3. Snap dos originais de volta às posições de origem
        if (selIdx >= 0 && selIdx < platforms.length) {
          platforms[selIdx].x = drag.origX;
          platforms[selIdx].y = drag.origY;
        }
        for (const entry of drag.origGroupPositions) {
          if (entry.idx >= 0 && entry.idx < platforms.length) {
            platforms[entry.idx].x = entry.origX;
            platforms[entry.idx].y = entry.origY;
          }
        }

        // 4. Selecionar as cópias recém-criadas
        if (newIndices.length > 0) {
          editorSelectedIdxRef.current = newIndices[0];
          editorSelectedIndicesRef.current = new Set(newIndices);
        }

        // 5. Limpar drag e salvar
        editorDragRef.current = null;
        saveSprites(platforms);
        if (gsRef.current) gsRef.current.platforms = platforms;
        const count = newIndices.length;
        editorCopiedMsgRef.current = {
          text: `✓ ${count} CÓPIA${count !== 1 ? 'S' : ''} ESTAMPADA${count !== 1 ? 'S' : ''}`,
          until: Date.now() + 2500,
        };
      }
    };
    if (cvs) {
      cvs.addEventListener('mousemove', onCanvasMouseMove);
      cvs.addEventListener('mousemove', onCanvasMiddleMove);
      cvs.addEventListener('mousedown', onCanvasMouseDown);
      cvs.addEventListener('contextmenu', onContextMenu);
      cvs.addEventListener('wheel', onCanvasWheel, { passive: false });
    }
    window.addEventListener('mouseup', onMouseUp);
    // Soltar o mouse em qualquer lugar solta o gatilho do Palito
    const onPointerRelease = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        fase3MouseHeldRef.current = false;
      }
    };
    window.addEventListener('pointerup', onPointerRelease);
    window.addEventListener('pointercancel', onPointerRelease);

    // Passo fixo de física: a física integra por passo (p.x += vx,
    // gravidade/atrito por passo), então sem isto a velocidade do jogo
    // era proporcional ao Hz da tela (120 Hz = o dobro de 60 Hz — no
    // online, quem tinha a tela mais rápida corria mais). O Update roda
    // em passos fixos de 1000/60 ms acumulando o tempo real; a
    // renderização continua a cada rAF.
    const STEP_MS = 1000 / 60;
    let accumulator = 0;

    // ── Controle USB/gamepad ──────────────────────────────────────────
    // Polling uma vez por frame, antes dos passos fixos: escreve no mesmo
    // keysRef e nas mesmas bordas "just pressed" do teclado, então menus,
    // fases 1/2/3 e treino respondem sem lógica duplicada. Sem controle
    // conectado, é só um getGamepads() vazio por frame.
    const showPadNotice = (text: string) => {
      setPadNotice(text);
      if (padNoticeTimerRef.current) clearTimeout(padNoticeTimerRef.current);
      padNoticeTimerRef.current = setTimeout(() => setPadNotice(null), 2600);
    };
    const pollGamepad = () => {
      if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
      const { keys: padKeys, edges, aimStick, justConnected, justDisconnected } =
        padInputRef.current.poll(navigator.getGamepads(), performance.now());
      fase3AimStickRef.current = aimStick;
      applyPadKeys(keysRef.current, kbKeysRef.current, padKeysRef.current, padKeys);
      padKeysRef.current = padKeys;
      if (justConnected) showPadNotice(t('🎮 Controle conectado'));
      if (justDisconnected) showPadNotice(t('🎮 Controle desconectado'));
      const anyEdge = edges.left || edges.right || edges.up || edges.down ||
        edges.space || edges.z || edges.swap || edges.esc ||
        edges.reload || edges.knife || edges.start || edges.mute;
      if (!anyEdge) return;
      initAudio();
      const phase = gsRef.current?.gamePhase;
      // Como a primeira tecla no menu: liga a trilha da tela inicial.
      if (phase === 'menu' && !menuMutedRef.current) {
        setMusicType(menuMusicType());
        startBeat();
      }
      if (edges.left) raceLeftJustPressed.current = true;
      if (edges.right) raceRightJustPressed.current = true;
      if (edges.up) {
        pauseUpJustPressed.current = true;
        lastJumpPressTime.current = performance.now();
      }
      if (edges.down) {
        pauseDownJustPressed.current = true;
        lastDownPressTime.current = performance.now();
      }
      if (edges.space) { // ✕ = Espaço
        spaceJustPressed.current = true;
        lastJumpPressTime.current = performance.now();
      }
      if (edges.z) zJustPressed.current = true; // □ = C (tiro Fase 3) + Z (rolamento 1/2)
      if (edges.swap) swapJustPressedRef.current = true; // △ = X
      if (edges.reload) rJustPressed.current = true; // L1/R1 = R
      if (edges.knife) knifeJustPressedRef.current = true; // R2 = faca da Jay
      if (edges.esc) escJustPressed.current = true; // ○ = ESC
      if (edges.start) {
        // Start: pausa onde ESC pausa (corrida, Fase 2 e Fase 3 têm
        // tela de pausa); nos menus confirma, como Enter.
        if (phase === 'playing' || phase === 'paused' || phase === 'fase2' || phase === 'fase3' || phase === 'fase4') {
          escJustPressed.current = true;
        } else {
          enterJustPressed.current = true;
        }
      }
      if (edges.mute && phase === 'menu') { // Select = M (só no menu, como o M)
        menuMutedRef.current = !menuMutedRef.current;
        setMenuMutedUi(menuMutedRef.current);
        try { localStorage.setItem('pursuit_menu_muted', menuMutedRef.current ? '1' : '0'); } catch (_) {}
        if (menuMutedRef.current) {
          stopBeat();
        } else {
          setMusicType(menuMusicType());
          startBeat();
        }
      }
    };

    const loop = (timestamp: number) => {
      pollGamepad();
      const frameDt = lastTime.current === 0
        ? STEP_MS
        : Math.min(timestamp - lastTime.current, 250);
      lastTime.current = timestamp;

      const keys = keysRef.current;
      const canvas = canvasRef.current;
      if (!canvas) { animRef.current = requestAnimationFrame(loop); return; }

      const ctx = canvas.getContext('2d')!;

      // Hi-DPI: o backing store tem o tamanho CSS × dpr. Mapeia as coordenadas
      // lógicas (CANVAS_W×CANVAS_H) para pixels de dispositivo a cada frame —
      // o estado do contexto é zerado quando o canvas é redimensionado, então
      // não basta aplicar uma vez. Todo o desenho abaixo continua em
      // coordenadas lógicas; só a rasterização ganha resolução (texto nítido,
      // pixel art continua com smoothing desligado nos drawImage).
      ctx.setTransform(canvas.width / CANVAS_W, 0, 0, canvas.height / CANVAS_H, 0, 0);

      const stepUpdate = (dt: number) => {
      const gs = gsRef.current!;

      // ── Reconstrói grade espacial quando o array de plataformas muda ──
      if (spatialGridSourceRef.current !== gs.platforms) {
        spatialGridSourceRef.current = gs.platforms;
        spatialGridRef.current = buildSpatialGrid(gs.platforms);
        // Mapa Platform→índice para lookup O(1) na colisão de balas
        const idxMap = new Map<Platform, number>();
        gs.platforms.forEach((p, i) => idxMap.set(p, i));
        platformIndexMapRef.current = idxMap;
        droneSolidPlatsRef.current = gs.platforms.filter(
          p => p.type === 'wall' && (p.x === 12100 || p.x === 21700)
        );
      }

      // --- Update ---
      if (gs.gamePhase === 'menu') {
        // Lobby online aberto sobre o menu: nenhuma tecla do menu age por
        // trás dele. Escape fecha o lobby e volta ao menu principal
        // (e sai da sala, se já entrou).
        if (onlinePanelOpenRef.current) {
          if (escJustPressed.current) closeOnlinePanelBackToRace();
          spaceJustPressed.current = false;
          enterJustPressed.current = false;
          escJustPressed.current = false;
          pauseUpJustPressed.current = false;
          pauseDownJustPressed.current = false;
          optionsJustPressed.current = false;
          trainingJustPressed.current = false;
          editorJustPressed.current = false;
        } else if (rankingPanelOpenRef.current) {
          if (escJustPressed.current) closeRankingPanel();
          spaceJustPressed.current = false;
          enterJustPressed.current = false;
          escJustPressed.current = false;
          pauseUpJustPressed.current = false;
          pauseDownJustPressed.current = false;
          optionsJustPressed.current = false;
          trainingJustPressed.current = false;
          editorJustPressed.current = false;
        } else if (chapterOpenRef.current) {
          // Leitor do Capítulo 1 aberto sobre o menu: nenhuma tecla do menu
          // age por trás dele. ESC/○ fecha; Espaço/Enter/✕ toca ou pausa a
          // narração (↑/↓ rolam o texto no efeito do leitor).
          if (escJustPressed.current) setChapterOpen(false);
          if (spaceJustPressed.current || enterJustPressed.current) toggleChapterAudio();
          spaceJustPressed.current = false;
          enterJustPressed.current = false;
          escJustPressed.current = false;
          pauseUpJustPressed.current = false;
          pauseDownJustPressed.current = false;
          optionsJustPressed.current = false;
          trainingJustPressed.current = false;
          editorJustPressed.current = false;
        } else if (showOptionsRef.current) {
          // Painel de opções aberto
          if (optionsViewRef.current === 'drones') {
            if (raceLeftJustPressed.current) { cycleDroneSkin(-1); raceLeftJustPressed.current = false; }
            if (raceRightJustPressed.current) { cycleDroneSkin(1); raceRightJustPressed.current = false; }
            if (enterJustPressed.current || spaceJustPressed.current) { confirmDroneSkin(); enterJustPressed.current = false; spaceJustPressed.current = false; }
            if (escJustPressed.current) { optionsViewRef.current = 'main'; escJustPressed.current = false; }
            spaceJustPressed.current = false;
          }
          if (optionsViewRef.current === 'main') {
            if (pauseUpJustPressed.current) { optionsFocusRef.current = (optionsFocusRef.current + 3) % 4; pauseUpJustPressed.current = false; }
            if (pauseDownJustPressed.current) { optionsFocusRef.current = (optionsFocusRef.current + 1) % 4; pauseDownJustPressed.current = false; }
            if (enterJustPressed.current || spaceJustPressed.current) {
              enterJustPressed.current = false;
              spaceJustPressed.current = false;
              if (optionsFocusRef.current === 0) {
                pendingDroneSkinRef.current = droneSkinRef.current;
                optionsViewRef.current = 'drones';
              } else if (optionsFocusRef.current === 1) {
                pendingPhaseMusicRef.current = phaseMusicRef.current;
                pendingMenuMusicRef.current = menuMusicRef.current;
                previewPlayingRef.current = null;
                stopBeat();
                optionsViewRef.current = 'music';
              } else if (optionsFocusRef.current === 2) {
                toggleCharacterVoices();
              } else {
                escJustPressed.current = true;
              }
            }
          }
          if (optionsViewRef.current === 'music') {
            const order = ['phase', 'menu', 'ok', 'back'] as const;
            const idx = order.indexOf(musicFocusRowRef.current);
            if (pauseDownJustPressed.current) {
              musicFocusRowRef.current = order[(idx + 1) % order.length];
              pauseDownJustPressed.current = false;
            }
            if (pauseUpJustPressed.current) {
              musicFocusRowRef.current = order[(idx + order.length - 1) % order.length];
              pauseUpJustPressed.current = false;
            }
            if (raceLeftJustPressed.current || raceRightJustPressed.current) {
              if (musicFocusRowRef.current === 'phase') cyclePhaseMusic();
              else if (musicFocusRowRef.current === 'menu') cycleMenuMusic();
              raceLeftJustPressed.current = false;
              raceRightJustPressed.current = false;
            }
            if (spaceJustPressed.current || enterJustPressed.current) {
              if (musicFocusRowRef.current === 'phase') togglePreview('phase');
              else if (musicFocusRowRef.current === 'menu') togglePreview('menu');
              else if (musicFocusRowRef.current === 'ok') confirmMusic();
              else discardMusic();
              spaceJustPressed.current = false;
              enterJustPressed.current = false;
            }
            if (escJustPressed.current) { discardMusic(); escJustPressed.current = false; }
          }
          if (trainingJustPressed.current) {
            // Entra na sala de treino
            trainingJustPressed.current = false;
            showOptionsRef.current = false;
            // Reinicia o jogador na posição inicial da sala
            const _tp = gs.player;
            _tp.x = 80; _tp.y = GROUND_Y - PLAYER_H;
            _tp.vx = 0; _tp.vy = 0;
            _tp.onGround = false; _tp.coyoteTime = 0;
            _tp.jumpCount = 0; _tp.doubleJumpReady = true;
            _tp.isRolling = false; _tp.isDivejumping = false;
            _tp.isWallRunning = false; _tp.wallRunTimer = 0;
            _tp.touchingWall = false; _tp.isSideFlipping = false;
            _tp.kongVaultPhase = null; _tp.kongVaultIsObstacle = false;
            _tp.state = 'idle'; _tp.health = PLAYER_MAX_HEALTH;
            _tp.invincible = false; _tp.facingRight = true;
            _tp.autoRoll = false; _tp.landingCrouch = false;
            gs.camera.x = 0; gs.camera.y = 0;
            gs.particles = []; gs.screenShake = 0;
            gs.time = 0;
            // Drone de treino: já posicionado onde vai aguardar o player
            gs.drone.x = 5600; gs.drone.y = 120;
            gs.drone.vx = 0; gs.drone.vy = 0;
            gs.drone.shootTimer = 2500;
            gs.bullets = [];
            stopBeat();
            stopDogAmbient();
            gs.gamePhase = 'training';
          } else if (spaceJustPressed.current || escJustPressed.current) {
            showOptionsRef.current = false;
            spaceJustPressed.current = false;
            escJustPressed.current = false;
          }
          pauseUpJustPressed.current = false;
          pauseDownJustPressed.current = false;
          optionsJustPressed.current = false;
          editorJustPressed.current = false;
          enterJustPressed.current = false;
          trainingJustPressed.current = false;
          // Não processa mais nada do menu enquanto opções estão abertas
        } else if (storyMenuOpenRef.current) {
          if (raceLeftJustPressed.current || raceRightJustPressed.current) {
            // Fase 4 ainda não tem bastidores: sem coluna 1 nela
            if (storyFocusRef.current < 3) {
              storyFocusColRef.current = storyFocusColRef.current === 0 ? 1 : 0;
            }
            raceLeftJustPressed.current = false;
            raceRightJustPressed.current = false;
          } else if (pauseUpJustPressed.current) {
            storyFocusRef.current = (storyFocusRef.current - 1 + 4) % 4;
            if (storyFocusRef.current === 3) storyFocusColRef.current = 0;
            pauseUpJustPressed.current = false;
          } else if (pauseDownJustPressed.current) {
            storyFocusRef.current = (storyFocusRef.current + 1) % 4;
            if (storyFocusRef.current === 3) storyFocusColRef.current = 0;
            pauseDownJustPressed.current = false;
          } else if (escJustPressed.current) {
            storyMenuOpenRef.current = false;
            escJustPressed.current = false;
          } else if (spaceJustPressed.current || enterJustPressed.current) {
            spaceJustPressed.current = false;
            enterJustPressed.current = false;
            if (storyFocusColRef.current === 1) {
              toggleBastidores(storyFocusRef.current);
            } else {
              const chosen = storyFocusRef.current;
              storyMenuOpenRef.current = false;
              if (chosen === 0) resetGame('story');
              else if (chosen === 1) startFase2();
              else if (chosen === 2) startFase3();
              else startFase4c(); // Fase 4 oficial: Road Rash
            }
          }
        } else if (raceMenuOpenRef.current) {
          if (raceLeftJustPressed.current || raceRightJustPressed.current) {
            if (raceFocusRef.current === 0) {
              raceDroneEnabledRef.current = !raceDroneEnabledRef.current;
            } else if (raceFocusRef.current === 1) {
              raceCheckpointsEnabledRef.current = !raceCheckpointsEnabledRef.current;
            } else if (raceFocusRef.current === 2) {
              raceRoundTargetRef.current = (raceRoundTargetRef.current % 3 + 1) as 1 | 2 | 3;
            }
            raceLeftJustPressed.current = false;
            raceRightJustPressed.current = false;
          } else if (pauseUpJustPressed.current) {
            raceFocusRef.current = (raceFocusRef.current - 1 + 4) % 4;
            pauseUpJustPressed.current = false;
          } else if (pauseDownJustPressed.current) {
            raceFocusRef.current = (raceFocusRef.current + 1) % 4;
            pauseDownJustPressed.current = false;
          } else if (escJustPressed.current) {
            raceMenuOpenRef.current = false;
            escJustPressed.current = false;
          } else if (spaceJustPressed.current || enterJustPressed.current) {
            if (raceFocusRef.current === 3) {
              raceMenuOpenRef.current = false;
              resetGame('race');
            }
            spaceJustPressed.current = false;
            enterJustPressed.current = false;
          }
        } else if (pauseUpJustPressed.current) {
          menuFocusRef.current = (menuFocusRef.current - 1 + 6) % 6;
          pauseUpJustPressed.current = false;
        } else if (pauseDownJustPressed.current) {
          menuFocusRef.current = (menuFocusRef.current + 1) % 6;
          pauseDownJustPressed.current = false;
        } else if (trainingJustPressed.current) {
          trainingJustPressed.current = false;
          spaceJustPressed.current = false;
          const _tp = gs.player;
          _tp.x = 80; _tp.y = GROUND_Y - PLAYER_H;
          _tp.vx = 0; _tp.vy = 0;
          _tp.onGround = false; _tp.coyoteTime = 0;
          _tp.jumpCount = 0; _tp.doubleJumpReady = true;
          _tp.isRolling = false; _tp.isDivejumping = false;
          _tp.isWallRunning = false; _tp.wallRunTimer = 0;
          _tp.touchingWall = false; _tp.isSideFlipping = false;
          _tp.kongVaultPhase = null; _tp.kongVaultIsObstacle = false;
          _tp.state = 'idle'; _tp.health = PLAYER_MAX_HEALTH;
          _tp.invincible = false; _tp.facingRight = true;
          _tp.autoRoll = false; _tp.landingCrouch = false;
          gs.camera.x = 0; gs.camera.y = 0;
          gs.particles = []; gs.screenShake = 0;
          gs.time = 0;
          stopBeat();
          stopDogAmbient();
          gs.gamePhase = 'training';
        } else if (optionsJustPressed.current) {
          showOptionsRef.current = true;
            optionsViewRef.current = 'main';
          optionsJustPressed.current = false;
        } else if (editorJustPressed.current) {
          // Editor só no computador do Cristiano: sem a senha guardada
          // neste navegador, o E pede a senha e confere no servidor —
          // só abre se conferir (e aí guarda, para as próximas vezes).
          let hasEditorPassword = false;
          try { hasEditorPassword = !!localStorage.getItem('pursuit_editor_password'); } catch { /* ignore */ }
          if (!hasEditorPassword) {
            editorJustPressed.current = false;
            const typed = window.prompt('Senha do editor:');
            if (typed) {
              fetch('/api/editor/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: typed }),
              }).then(r => {
                if (r.ok) {
                  try { localStorage.setItem('pursuit_editor_password', typed); } catch { /* ignore */ }
                  editorJustPressed.current = true;
                }
              }).catch(() => { /* sem rede: não abre */ });
            }
          } else if (!levelPatchLoadedRef.current) {
            // Bloqueia entrada no editor enquanto o level-patch.json não terminar
            // de carregar — entrar antes pode descartar mudanças salvas.
            editorCopiedMsgRef.current = {
              text: '⏳ AGUARDE — carregando fase salva do servidor...',
              until: Date.now() + 1500,
            };
          } else {
            editorJustPressed.current = false;
            spaceJustPressed.current = false;
            editorCamXRef.current = 0;
            editorHoveredIdxRef.current = -1;
            editorBaselineKeysRef.current = new Set(platformsRef.current.map(platBaseKey));
            editorSavedSignatureRef.current = platformsSignature(platformsRef.current);
            editorDirtyRef.current = false;
            editorSaveStatusRef.current = 'saved';
            editorSaveStatusMessageRef.current = '';
            stopBeat();
            stopDogAmbient();
            // Enter the editor from a clean level template, never from a
            // runtime-mutated set of platforms.
            const editorPlatforms = clonePlatformSnapshot(
              runtimeLevelSnapshotRef.current ?? platformsRef.current,
            );
            platformsRef.current = editorPlatforms;
            runtimeLevelSnapshotRef.current = clonePlatformSnapshot(editorPlatforms);
            gs.platforms = editorPlatforms;
            gs.gamePhase = 'editor';
          }
        } else if (spaceJustPressed.current || enterJustPressed.current) {
          if (menuFocusRef.current === 5) {
            showOptionsRef.current = true;
            optionsViewRef.current = 'main';
          } else if (menuFocusRef.current === 4) {
            trainingJustPressed.current = true;
          } else if (menuFocusRef.current === 2) {
            openOnlineLobby();
          } else if (menuFocusRef.current === 3) {
            raceMenuOpenRef.current = true;
            raceFocusRef.current = 0;
          } else if (menuFocusRef.current === 1) {
            setChapterOpen(true);
          } else {
            storyMenuOpenRef.current = true;
            storyFocusRef.current = 0;
            storyFocusColRef.current = 0;
          }
          spaceJustPressed.current = false;
          enterJustPressed.current = false;
        }
      } else if (gs.gamePhase === 'editor') {
        // Detecta mudanças no conteúdo (move/resize/hitbox/crop/rotação/sprite)
        // a cada ~500ms e agenda auto-save quando difere do último salvo.
        const nowDirtyCheck = Date.now();
        if (nowDirtyCheck - editorLastDirtyCheckRef.current >= 500) {
          editorLastDirtyCheckRef.current = nowDirtyCheck;
          if (levelPatchLoadedRef.current && editorSaveStatusRef.current !== 'saving') {
            const sigNow = platformsSignature(platformsRef.current);
            if (sigNow !== editorSavedSignatureRef.current) {
              if (!editorDirtyRef.current) markEditorDirty();
              editorDirtyRef.current = true;
              if (editorSaveStatusRef.current === 'saved') {
                editorSaveStatusRef.current = 'pending';
                editorSaveStatusMessageRef.current = 'modificado — salvando em breve...';
              }
            }
          }
        }
        if (escJustPressed.current) {
          escJustPressed.current = false;
          spaceJustPressed.current = false;
          editorTestModeRef.current = false;
          stopDogAmbient();
          // O Editor pode ter sido usado em modo de teste com drone; ao voltar
          // ao menu, restaura a cópia limpa capturada antes do teste.
          resetToMenu();
        } else if (editorSpawnJustPressed.current) {
          editorSpawnJustPressed.current = false;
          const spawnX = editorMouseWorldRef.current.x;
          // Detecta plataforma mais alta sob o spawnX para spawnar em cima dela
          const platsUnder = platformsRef.current.filter(p =>
            p.type !== 'ground' &&
            spawnX >= p.x && spawnX <= p.x + p.w
          );
          let spawnY: number;
          if (platsUnder.length > 0) {
            platsUnder.sort((a, b) => a.y - b.y);
            const top = platsUnder[0];
            // Se a plataforma tem collision boxes, usa o topo da mais alta
            if (top.collisionBoxes && top.collisionBoxes.length > 0) {
              const minBoxTop = Math.min(...top.collisionBoxes.map(cb => top.y + cb.y));
              spawnY = minBoxTop - PLAYER_H;
            } else {
              spawnY = top.y - PLAYER_H;
            }
          } else {
            spawnY = GROUND_Y - PLAYER_H - 28;
          }
          editorLastSpawnXRef.current = spawnX;
          editorLastSpawnYRef.current = spawnY;
          editorTestSnapshotRef.current = snapshotPlatforms();
          const newState = makeInitialState('story');
          // Usa gameMode wall-test para desabilitar o drone durante o teste
          newState.gameMode = 'wall-test';
          newState.gamePhase = 'playing';
          newState.player.x = spawnX;
          newState.player.y = spawnY;
          newState.player.vx = 0;
          newState.player.vy = 0;
          newState.camera.x = editorCamXRef.current;
          gsRef.current = newState;
          editorTestModeRef.current = true;
          editorRealStoryModeRef.current = false;
          initDogAmbient(dogGrowlUrl);
        } else if (editorRealStoryJustPressed.current) {
          // BARRA (/) — jogo real a partir da posição atual do cursor
          editorRealStoryJustPressed.current = false;
          const spawnX = editorMouseWorldRef.current.x;
          const platsUnder = platformsRef.current.filter(p =>
            p.type !== 'ground' && spawnX >= p.x && spawnX <= p.x + p.w
          );
          let spawnY: number;
          if (platsUnder.length > 0) {
            platsUnder.sort((a, b) => a.y - b.y);
            const top = platsUnder[0];
            if (top.collisionBoxes && top.collisionBoxes.length > 0) {
              const minBoxTop = Math.min(...top.collisionBoxes.map(cb => top.y + cb.y));
              spawnY = minBoxTop - PLAYER_H;
            } else {
              spawnY = top.y - PLAYER_H;
            }
          } else {
            spawnY = GROUND_Y - PLAYER_H - 28;
          }
          editorLastSpawnXRef.current = spawnX;
          editorLastSpawnYRef.current = spawnY;
          editorTestSnapshotRef.current = snapshotPlatforms();
          const rsState = makeInitialState('story');
          rsState.gamePhase = 'playing';
          rsState.player.x = spawnX;
          rsState.player.y = spawnY;
          rsState.player.vx = 0;
          rsState.player.vy = 0;
          rsState.camera.x = editorCamXRef.current;
          // Pré-ativa flags e checkpoint baseado na zona de spawn,
          // espelhando exatamente o que o jogo real teria feito.
          {
            const JY_X  = 12100;  // junkyard entry (só HP, não é CP de respawn)
            const PJ_X  = 21720;  // pós-junkyard → 1º CP real
            const SC_X  = 30598;  // 2º CP real
            if (spawnX > SC_X) {
              rsState.junkyardHealthGiven    = true;
              rsState.postJunkyardHealthGiven = true;
              rsState.secondCheckpointGiven  = true;
              rsState.storyCheckpointX       = SC_X;
            } else if (spawnX > PJ_X) {
              rsState.junkyardHealthGiven    = true;
              rsState.postJunkyardHealthGiven = true;
              rsState.storyCheckpointX       = PJ_X;
            } else if (spawnX > JY_X) {
              rsState.junkyardHealthGiven    = true;
              rsState.storyCheckpointX       = 0; // ainda sem CP real → morre → início
            } else {
              rsState.storyCheckpointX       = 0; // zona inicial → morre → início
            }
            // CPs do editor: nascer depois de um CP usa ele como respawn,
            // não o CP fixo anterior (mesma regra do jogo real acima).
            for (const cp of editorCustomCheckpointsRef.current) {
              if (spawnX > cp.x && cp.x > rsState.storyCheckpointX) {
                rsState.storyCheckpointX = cp.x;
              }
            }
          }
          // Drone aparece atrás do Horácio
          rsState.drone.x = spawnX - 320;
          rsState.drone.y = GROUND_Y - 220;
          rsState.drone.vx = 0;
          rsState.drone.vy = 0;
          rsState.drone.shootTimer = SHOOT_COOLDOWN * 2;
          gsRef.current = rsState;
          editorTestModeRef.current = true;
          editorRealStoryModeRef.current = true;
          startBeatMP3Forced();
          initDogAmbient(dogGrowlUrl);
        } else {
          const keys = keysRef.current;
          if (keys.left)  editorCamXRef.current = Math.max(0, editorCamXRef.current - EDITOR_PAN_SPEED);
          if (keys.right) editorCamXRef.current = editorCamXRef.current + EDITOR_PAN_SPEED;
          if (keys.up)    editorCamYRef.current = Math.max(-4000, editorCamYRef.current - EDITOR_PAN_SPEED);
          if (keys.down)  editorCamYRef.current = Math.min(300,   editorCamYRef.current + EDITOR_PAN_SPEED);
          // ── Auto-scroll de borda durante drag (cursor-based) ─────────────
          if (editorDragRef.current && editorDragRef.current.mode === 'move') {
            const selIdx = editorSelectedIdxRef.current;
            const p = platformsRef.current[selIdx];
            if (p) {
              const cy = editorMouseCanvasRef.current.y;
              const cx = editorMouseCanvasRef.current.x;
              const EDGE = 70;
              const SPEED = 12;

              const applyScrollY = (delta: number) => {
                // delta < 0 = câmera sobe; > 0 = desce
                editorCamYRef.current = Math.max(-4000, Math.min(300, editorCamYRef.current + delta));
                // Mover objeto e referenciais do drag pelo mesmo delta → objeto sobe/desce no mundo
                p.y += delta;
                editorDragRef.current!.origY   += delta;
                editorDragRef.current!.startWY += delta;
                editorDragRef.current!.origGroupPositions = editorDragRef.current!.origGroupPositions.map((entry) => {
                  const gp = platformsRef.current[entry.idx];
                  if (gp) gp.y += delta;
                  return { ...entry, origY: entry.origY + delta };
                });
              };

              const applyScrollX = (delta: number) => {
                const prevX = editorCamXRef.current;
                editorCamXRef.current = Math.max(0, editorCamXRef.current + delta);
                const actual = editorCamXRef.current - prevX;
                p.x += actual;
                editorDragRef.current!.origX   += actual;
                editorDragRef.current!.startWX += actual;
                editorDragRef.current!.origGroupPositions = editorDragRef.current!.origGroupPositions.map((entry) => {
                  const gp = platformsRef.current[entry.idx];
                  if (gp) gp.x += actual;
                  return { ...entry, origX: entry.origX + actual };
                });
              };

              if (cy < EDGE) {
                applyScrollY(-Math.ceil(SPEED * (1 - cy / EDGE)));
              } else if (cy > CANVAS_H - EDGE) {
                applyScrollY(Math.ceil(SPEED * ((cy - (CANVAS_H - EDGE)) / EDGE)));
              }
              if (cx < EDGE) {
                applyScrollX(-Math.ceil(SPEED * (1 - cx / EDGE)));
              } else if (cx > CANVAS_W - EDGE) {
                applyScrollX(Math.ceil(SPEED * ((cx - (CANVAS_W - EDGE)) / EDGE)));
              }
            }
          }
        }
        // Delete key: remove hitbox selecionada em modo colisão
        if (editorDeleteBoxJustPressed.current) {
          editorDeleteBoxJustPressed.current = false;
          const p = platformsRef.current[editorSelectedIdxRef.current];
          if (p && editorCollisionModeRef.current) {
            pushEditorHistory();
            editorCollisionBoxIdxRef.current = removePlatformCollisionBox(p, editorCollisionBoxIdxRef.current);
            const hasBoxes = (p.collisionBoxes?.length ?? 0) > 0;
            if (!hasBoxes) editorCollisionModeRef.current = false;
            copyPlatText(platCoordText(p), hasBoxes ? `✓ BOX REMOVIDA` : `✓ COLISÃO RESETADA`);
          } else {
            deleteEditorSelectedObjects();
          }
        }
        gs.camera.x = editorCamXRef.current;
        gs.camera.y = editorCamYRef.current;
        spaceJustPressed.current = false;
        editorJustPressed.current = false;
        editorSpawnJustPressed.current = false;
      } else if (gs.gamePhase === 'paused') {
        if (!wasPausedRef.current) {
          wasPausedRef.current = true;
          duckMusic(true);
          silenceDogAmbient(); // corta imediatamente; updateDogAmbient retoma no unpause
        }
        if (pauseDownJustPressed.current) {
          pauseSelection.current = 1;
          pauseDownJustPressed.current = false;
        }
        if (pauseUpJustPressed.current) {
          pauseSelection.current = 0;
          pauseUpJustPressed.current = false;
        }
        if (escJustPressed.current) {
          // ESC despausa diretamente, de volta p/ onde pausou
          escJustPressed.current = false;
          enterJustPressed.current = false;
          spaceJustPressed.current = false;
          // Barra de precisão (Fase 3): na pausa o update não
          // roda e o prevFire congela — botão segurado ao
          // retomar (Espaço do CONTINUAR, C/□ apertado na
          // pausa) viraria tiro do Prata no 1º passo. Trava a
          // borda: só dispara depois de soltar e reapertar.
          if (fase3Ref.current?.denteScene) fase3Ref.current.denteScene.prevFire = true;
          gs.gamePhase = pausedFromRef.current;
          wasPausedRef.current = false;
          duckMusic(false);
          resumeDenteVoices();
        } else if (enterJustPressed.current || spaceJustPressed.current) {
          enterJustPressed.current = false;
          spaceJustPressed.current = false;
          wasPausedRef.current = false;
          duckMusic(false);
          if (pauseSelection.current === 0) {
            // idem ESC acima: Espaço/✕ do CONTINUAR segurado
            // não vira tiro da barra ao retomar
            if (fase3Ref.current?.denteScene) fase3Ref.current.denteScene.prevFire = true;
            gs.gamePhase = pausedFromRef.current;
            resumeDenteVoices();
          } else if (pausedFromRef.current === 'fase4') {
            fase4Ref.current = null;
            fase4bRef.current = null;
            fase4cRef.current = null;
            setFase4Engine(false);
            setFase4Siren(false);
            menuFocusRef.current = 0;
            resetToMenu();
            stopBeat();
            if (!menuMutedRef.current) {
              setMusicType(menuMusicType());
              startBeat();
            }
          } else if (pausedFromRef.current === 'fase3') {
            stopDenteVoices();
            // sair da Fase 3 só por aqui, como na Fase 1
            fase3Ref.current = null;
            menuFocusRef.current = 0;
            resetToMenu();
            stopBeat();
            if (!menuMutedRef.current) {
              setMusicType(menuMusicType());
              startBeat();
            }
          } else {
            editorTestModeRef.current = false;
            editorRealStoryModeRef.current = false;
            stopBeat();
            stopDogAmbient();
            menuFocusRef.current = 0;
            // Sair da pausa no meio de uma corrida online = desistência.
            if (onlineActiveRef.current && !onlineFinishedRef.current) {
              try { onlineClientRef.current?.sendFinish(null, true); } catch { /* ignore */ }
              onlineFinishedRef.current = true;
            }
            // Sair da pausa para o menu inicia uma sessão nova. Isso limpa
            // caixas/pneus destruídos sem reconstruir a fase quando Esc apenas
            // abre a pausa.
            resetToMenu();
          }
        }
      } else if (gs.gamePhase === 'race-countdown') {
        // Congela todas as teclas durante a contagem regressiva
        clearKeys();
        if (escJustPressed.current) {
          escJustPressed.current = false;
          // No online, Esc sai da corrida antes da largada (desistência
          // — o outro recebe W.O.); no solo, continua ignorado.
          if (onlineActiveRef.current) leaveOnline();
        }
        gs.raceCountdownTimer -= dt;
        if (gs.raceCountdownTimer <= 0) {
          gs.raceCountdownTimer = 0;
          gs.gamePhase = 'playing';
        }
      } else if (gs.gamePhase === 'playing') {
        // Largada: pede o token assinado ao servidor (relógio dele)
        if (!runTokenRequestedRef.current && gs.time < 2000 && !editorTestModeRef.current) {
          runTokenRequestedRef.current = true;
          runTokenRef.current = null;
          const cfg = gs.gameMode === 'story'
            ? { rounds: 1, droneEnabled: true, checkpointsEnabled: true }
            : { rounds: gs.raceRoundTarget, droneEnabled: gs.raceDroneEnabled, checkpointsEnabled: gs.raceCheckpointsEnabled };
          const requestRunToken = (attempt: number) => {
            fetch('/api/race-runs/start', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(cfg),
            }).then(r => r.ok ? r.json() : null)
              .then(d => {
                if (d?.token) {
                  runTokenRef.current = d.token;
                  // splits cruzados antes do token chegar entram agora
                  if (splitQueueRef.current.length > 0) {
                    const head = splitQueueRef.current[0];
                    fetch('/api/race-runs/checkpoint', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ runToken: runTokenRef.current, splitIndex: head }),
                    }).then(r => r.ok ? r.json() : null)
                      .then(dd => {
                        if (dd?.token) {
                          runTokenRef.current = dd.token;
                          splitQueueRef.current.shift();
                        }
                      }).catch(() => { /* proximo cruzamento re-tenta a fila */ });
                  }
                  return;
                }
                throw new Error('no_token');
              })
              .catch(() => {
                // Falha de rede não pode custar o ranking: repete com
                // espera crescente enquanto a corrida estiver valendo.
                if (attempt < 8 && runTokenRequestedRef.current && !runTokenRef.current) {
                  setTimeout(() => requestRunToken(attempt + 1), Math.min(8000, 1000 * 2 ** attempt));
                }
              });
          };
          requestRunToken(0);
        }
        // Nível 2: avisa o servidor ao cruzar cada ponto de conferência
        if (
          !editorTestModeRef.current &&
          nextSplitRef.current < SPLIT_POINTS.length &&
          gs.player.x >= SPLIT_POINTS[nextSplitRef.current]
        ) {
          const splitIndex = nextSplitRef.current;
          nextSplitRef.current = splitIndex + 1;
          if (nextSplitRef.current >= SPLIT_POINTS.length) nextSplitRef.current = 0;
          // Fila em ordem com repetição: uma falha de rede num aviso
          // não pode fazer os seguintes chegarem fora de ordem e
          // derrubar um tempo legítimo. Só avança com a confirmação.
          splitQueueRef.current.push(splitIndex);
          const drainSplitQueue = (attempt: number) => {
            if (splitSendingRef.current && attempt === 0) return;
            const head = splitQueueRef.current[0];
            if (head === undefined || !runTokenRef.current) { splitSendingRef.current = false; return; }
            splitSendingRef.current = true;
            fetch('/api/race-runs/checkpoint', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ runToken: runTokenRef.current, splitIndex: head }),
            }).then(r => r.ok ? r.json() : null)
              .then(d => {
                if (!d?.token) throw new Error('split_failed');
                runTokenRef.current = d.token;
                splitQueueRef.current.shift();
                splitSendingRef.current = false;
                drainSplitQueue(0);
              })
              .catch(() => {
                if (attempt < 10) {
                  setTimeout(() => drainSplitQueue(attempt + 1), Math.min(8000, 1000 * 2 ** attempt));
                } else {
                  splitSendingRef.current = false;
                }
              });
          };
          drainSplitQueue(0);
        }
        if (editorSpawnJustPressed.current && editorTestModeRef.current) {
          // Ctrl pressionado durante teste do editor: volta pro editor onde o jogador está
          editorSpawnJustPressed.current = false;
          spaceJustPressed.current = false;
          editorCamXRef.current = gs.camera.x;
          gs.gamePhase = 'editor';
          gs.camera.x = editorCamXRef.current;
          editorDroneEnabledRef.current = false;
          editorRealStoryModeRef.current = false;
          stopBeat();
          stopDogAmbient();
          gs.bullets = [];
        } else if (escJustPressed.current) {
          escJustPressed.current = false;
          // No online, Esc não pausa (pausar congelaria o relógio local
          // e o tempo enviado ao servidor ficaria menor que o real):
          // Esc SAI da corrida — desistência, o outro recebe W.O.
          if (onlineActiveRef.current) {
            leaveOnline();
          } else {
            pauseSelection.current = 0;
            pauseDownJustPressed.current = false;
            pauseUpJustPressed.current = false;
            spaceJustPressed.current = false;
            enterJustPressed.current = false;
            pausedFromRef.current = 'playing';
            stopLongWeaponSounds(); gs.gamePhase = 'paused';
          }
        }
        gs.time += dt;
        showControls.current = gs.time < 8000;

        const spawnP = (x: number, y: number, color: string) =>
          spawnParticleHelper(gs.particles, x, y, color);

        const now = performance.now();
        const windowDive =
          (keys.down && keys.space);
        const effectiveKeys = windowDive ? { ...keys, dive: true } : keys;

        // Consulta grade espacial: só plataformas próximas ao jogador (~±900px)
        const PHYS_MARGIN = 900;
        const _nearbyPhys = spatialGridRef.current
          ? queryGrid(spatialGridRef.current, gs.player.x - PHYS_MARGIN, gs.player.x + PHYS_MARGIN)
          : gs.platforms;
        const _destroyedPlatSet = (gs.destroyedBoxIndices.length > 0 || gs.destroyedTireIndices.length > 0)
          ? new Set([
              ...gs.destroyedBoxIndices.map(i => gs.platforms[i]),
              ...gs.destroyedTireIndices.map(i => gs.platforms[i]),
            ])
          : null;
        const activePlatforms = _destroyedPlatSet
          ? _nearbyPhys.filter(p => !_destroyedPlatSet.has(p))
          : _nearbyPhys;

        // Janela de física própria do ghost: como ele corre livre e pode ficar
        // bem longe do jogador (ex: jogador parado, ghost correndo a fase toda
        // pra "simular uma corrida real"), usar a janela do jogador faria o
        // ghost cair no vácuo assim que passasse de ±900px dele. Consulta uma
        // janela separada centrada na posição do PRÓPRIO ghost.
        const _ghostForPhys = ghostEnabledRef.current ? ghostPlayerRef.current : null;
        const _nearbyGhostPhys = (_ghostForPhys && spatialGridRef.current)
          ? queryGrid(spatialGridRef.current, _ghostForPhys.x - PHYS_MARGIN, _ghostForPhys.x + PHYS_MARGIN)
          : null;
        const ghostActivePlatforms = _nearbyGhostPhys
          ? (_destroyedPlatSet ? _nearbyGhostPhys.filter(p => !_destroyedPlatSet.has(p)) : _nearbyGhostPhys)
          : activePlatforms;
        const _prevOnGround = gs.player.onGround;
        const _prevVy = gs.player.vy;
        const _prevJumpCount = gs.player.jumpCount;
        const _prevPlayerState = gs.player.state;
        // No modo Corrida sem drone, caixas podem ser escaladas no ferro-velho,
        // mas o trecho final precisa permitir a ejeção lateral do wall-run
        // para alcançar a parede de tic-tac. A física usa allowBoxClimb para
        // bloquear essa ejeção, então ele só fica ativo antes da região final.
        const _playerAllowBoxClimb =
          gs.gameMode === 'race' &&
          !gs.raceDroneEnabled &&
          gs.player.x < 35000;
        const _prioritizeUpperJunkyardBox =
          gs.gameMode === 'story' ||
          (gs.gameMode === 'race' && gs.raceDroneEnabled);
        updatePlayer(
          gs.player,
          effectiveKeys,
          activePlatforms,
          dt,
          spawnP,
          _playerAllowBoxClimb,
          _prioritizeUpperJunkyardBox,
        );

        // ── Ghost Horácio IA ─────────────────────────────────────────────────
        if (ghostEnabledRef.current) {
          const _ghost = ghostPlayerRef.current;
          if (!_ghost || isGhostDead(_ghost)) {
            // Registra marcador de morte na última posição conhecida
            if (_ghost && (_ghost.state === 'dead' || _ghost.y > CANVAS_H + 20)) {
              const _dm = ghostDeathMarkersRef.current;
              _dm.push({ x: _ghost.x + _ghost.w / 2, y: Math.min(_ghost.y + _ghost.h / 2, CANVAS_H + 60) });
              if (_dm.length > 8) _dm.shift();
              // Persiste rastro + marcadores em arquivo para análise pelo agente
              fetch('/__editor/save-ghost-trail', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  spawnX: ghostSpawnRef.current.x,
                  spawnY: ghostSpawnRef.current.y,
                  trail: ghostTrailRef.current,
                  deaths: ghostDeathMarkersRef.current,
                  savedAt: new Date().toISOString(),
                }),
              }).catch(() => { /* best-effort */ });
            }
            // NÃO limpa a trilha ao morrer — fica visível para análise.
            // Só zera ao pressionar G para desligar e religar o ghost.
            ghostTrailTickRef.current = 0;
            ghostAutoReplayArmedRef.current = false; // nova run: libera piloto automático
            ghostTictacSnapDoneRef.current  = false; // libera snap do tic-tac
            // Respawn do ghost:
            // • Modo real (/): respawna no último checkpoint do Horácio (gs.storyCheckpointX),
            //   exatamente como Horácio faz — nunca avança além do mapa nem fica no limbo.
            // • Modo normal (Ctrl / wall-test): respawna sempre no ponto onde G foi
            //   pressionado (ghostSpawnRef.current) — spawn fixo de debug, sem avançar.
            let _cpX: number;
            let _cpY: number;
            if (editorRealStoryModeRef.current) {
              _cpX = gs.storyCheckpointX > 0 ? gs.storyCheckpointX : ghostSpawnRef.current.x;
              _cpY = GROUND_Y - PLAYER_H;
            } else {
              _cpX = ghostSpawnRef.current.x;
              _cpY = ghostSpawnRef.current.y;
            }
            ghostPlayerRef.current = createGhostPlayer(_cpX, _cpY);
          } else {
            // ── Piloto automático: auto-dispara o player-recording quando o ghost
            //    cruza o startX exato da gravação (±40px de tolerância). Após o
            //    replay terminar, ghostPlayer.ts já retorna a IA normal sozinho
            //    (replayFrames = null → stepGhostPlayer volta ao comportamento padrão).
            if (
              !ghostAutoReplayArmedRef.current &&
              ghostAutoReplayDataRef.current &&
              ghostAutoReplayDataRef.current.length > 0
            ) {
              const _trigX = ghostAutoReplayStartXRef.current;
              const _ghostCX = _ghost.x + _ghost.w / 2;
              // O rival/ghost pode avançar até ~325px em um frame (dt máximo
              // de 50ms). Não use uma faixa estreita com limite superior:
              // atravessar essa faixa fazia o replay nunca ser carregado.
              if (_ghostCX >= _trigX - 40 && _ghostCX < _trigX + 420) {
                ghostAutoReplayArmedRef.current = true;
                // Snapa o ghost para a posição exata onde a gravação foi feita
                _ghost.x  = ghostAutoReplayStartXRef.current;
                _ghost.y  = ghostAutoReplayStartYRef.current;
                _ghost.vx = 0;
                _ghost.vy = 0;
                loadGhostRecording(_ghost, ghostAutoReplayDataRef.current);
              }
            }
            // ── Snap determinístico do tic-tac ──────────────────────────────────
            // Quando o ghost se aproxima da parede noHang (x:36321), pequenas
            // diferenças acumuladas de física ao longo dos ~36000px anteriores
            // podem deixá-lo em estado ligeiramente diferente (vx, vy, jumpCount)
            // dependendo do dt de cada frame e de quanto tempo passou longe do
            // jogador. O snap normaliza o estado ANTES do wall-run para que a
            // sequência wall-run → eject left → pulo na plataforma seja idêntica
            // a uma gravação fixa, independente da distância ao jogador.
            const TICTAC_SNAP_X = 36260; // ~60px antes da parede x:36321
            const _ghostCXSnap  = _ghost.x + _ghost.w / 2;
            if (
              !ghostTictacSnapDoneRef.current &&
              _ghostCXSnap >= TICTAC_SNAP_X - 10 &&
              _ghostCXSnap <  TICTAC_SNAP_X + 80
            ) {
              ghostTictacSnapDoneRef.current = true;
              // Garante chegada no chão, à velocidade normal, com jumps frescos
              _ghost.y              = GROUND_Y - PLAYER_H;
              _ghost.vy             = 0;
              _ghost.vx             = PLAYER_SPEED;
              _ghost.onGround       = true;
              _ghost.jumpCount      = 0;
              _ghost.doubleJumpReady = false;
              _ghost.isWallRunning  = false;
              _ghost.isWallClimbUp  = false;
              _ghost.isWallHanging  = false;
              _ghost.isSideFlipping = false;
              _ghost.isRolling      = false;
            }
            ghostLastDecisionRef.current = stepGhostPlayer(
              _ghost,
              ghostActivePlatforms,
              dt,
              spawnP,
              false,
              _prioritizeUpperJunkyardBox,
            );
            // Registra posição na trilha a cada 3 frames (~50ms @ 60fps)
            ghostTrailTickRef.current++;
            if (ghostTrailTickRef.current >= 3) {
              ghostTrailTickRef.current = 0;
              const _trail = ghostTrailRef.current;
              _trail.push({ x: _ghost.x + _ghost.w / 2, y: _ghost.y + _ghost.h / 2, d: ghostLastDecisionRef.current });
              // No modo teste real (/) o rastro nunca é apagado — fica visível a fase
              // inteira. Só o wall-test mantém o cap de ~25s (histórico curto de debug).
              if (!editorRealStoryModeRef.current && _trail.length > 500) _trail.shift();
            }

            // ── Detecção de "travado sem morrer" → salva trail p/ análise ──────
            // Alguns obstáculos (ex: muro alto pós-escadaria) podem prender o
            // ghost sem matá-lo (ele fica só quicando/oscilando no lugar, tentando
            // pular e recuando). Como o save normal só dispara na morte, isso nunca
            // gerava dado. Mede DESLOCAMENTO LÍQUIDO numa janela de 2.5s (não delta
            // frame-a-frame, que falha com oscilação: o ghost pode variar >3px por
            // frame enquanto quica no lugar sem nunca progredir de verdade).
            ghostStuckTimeRef.current += dt;
            if (ghostStuckTimeRef.current >= 2500) {
              const _netMoved = Math.abs(_ghost.x - ghostStuckXRef.current);
              if (_netMoved < 40) {
                if (!ghostStuckSavedRef.current) {
                  ghostStuckSavedRef.current = true;
                  fetch('/__editor/save-ghost-trail', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      spawnX: ghostSpawnRef.current.x,
                      spawnY: ghostSpawnRef.current.y,
                      trail: ghostTrailRef.current,
                      deaths: ghostDeathMarkersRef.current,
                      stuckAt: { x: _ghost.x, y: _ghost.y, decision: ghostLastDecisionRef.current },
                      reason: 'stuck',
                      savedAt: new Date().toISOString(),
                    }),
                  }).catch(() => { /* best-effort */ });
                }
              } else {
                ghostStuckSavedRef.current = false; // progrediu de verdade: libera próximo save
              }
              ghostStuckTimeRef.current = 0;
              ghostStuckXRef.current = _ghost.x;
            }
            // ── Checkpoint próprio do ghost — só no modo teste real (/) ────
            if (editorRealStoryModeRef.current) {
              if (!ghostCp1PassedRef.current && _ghost.x > 21720) {
                ghostCp1PassedRef.current = true;
                ghostCheckpointXRef.current = _ghost.x;
              }
              if (!ghostCp2PassedRef.current && _ghost.x > 30598) {
                ghostCp2PassedRef.current = true;
                ghostCheckpointXRef.current = _ghost.x;
              }
            }
          }
        }

        // ── Rival da Corrida ─────────────────────────────────────────────────
        if (gs.gameMode === 'race' && racePlayerRef.current) {
          const _rival = racePlayerRef.current;
          if (onlineActiveRef.current) {
            // ONLINE: o rival é o outro jogador, via rede. Nunca passa pela
            // IA do fantasma nem respawna sozinho: a posição vem dos
            // snapshots interpolados; se ele morrer, o computador dele
            // respawna e os snapshots voltam do checkpoint.
            const _snap = onlineInterpolatorRef.current.sample(performance.now());
            if (_snap) advanceRemotePlayer(_rival, _snap, dt);
          } else if (isGhostDead(_rival)) {
            // Respawna no último checkpoint do rival
            // Usa a posição fixa e segura do último checkpoint conquistado,
            // nunca a posição exata do frame em que ele morreu.
            const _rCpX = gs.raceCheckpointsEnabled
              ? (raceCheckpointXRef.current >= 30598
                ? 30598
                : raceCheckpointXRef.current >= 21720
                  ? 21720
                  : 80)
              : 80;
            racePlayerRef.current = createGhostPlayer(_rCpX, GROUND_Y - PLAYER_H);
            // O checkpoint do segundo rio fica antes da gravação da escadaria.
            // Permite repetir o trecho gravado numa nova tentativa do rival.
            raceReplayArmedRef.current = _rCpX >= ghostAutoReplayStartXRef.current - 80;
            raceTictacSnapDoneRef.current = _rCpX >= 36260;
          } else {
            // Exatamente a mesma janela física usada pelo ghost de teste.
            // Uma janela maior muda quais paredes são detectadas por
            // computeGhostKeys e pode alterar a escolha do muro do tic-tac.
            const _RIVAL_WINDOW = 900;
            const _rivalPlatsNear = spatialGridRef.current
              ? queryGrid(spatialGridRef.current, _rival.x - _RIVAL_WINDOW, _rival.x + _RIVAL_WINDOW)
              : gs.platforms;
            const _rivalPlats = _destroyedPlatSet
              ? _rivalPlatsNear.filter(p => !_destroyedPlatSet.has(p))
              : _rivalPlatsNear;

            // ── Replay da escadaria/telhado ─────────────────────────────────
            // O ghost de teste usa a gravação do Horácio para transpor o muro
            // alto em x=31676. O rival da corrida deve usar exatamente a mesma
            // sequência de inputs, em vez de tentar a IA procedural nessa zona.
            if (
              !raceReplayArmedRef.current &&
              ghostAutoReplayDataRef.current &&
              ghostAutoReplayDataRef.current.length > 0
            ) {
              const _trigX = ghostAutoReplayStartXRef.current;
              const _rivalCX = _rival.x + _rival.w / 2;
              // O replay é obrigatório para o trecho programado. Se o rival já
              // estiver muito à frente quando a gravação terminar de carregar,
              // não podemos deixar a IA assumir silenciosamente: reposicionamos
              // no início exato e executamos todos os frames, como no ghost.
              if (_rivalCX >= _trigX - 40) {
                raceReplayArmedRef.current = true;
                _rival.x = ghostAutoReplayStartXRef.current;
                _rival.y = ghostAutoReplayStartYRef.current;
                _rival.vx = 0;
                _rival.vy = 0;
                loadGhostRecording(_rival, ghostAutoReplayDataRef.current);
              }
            }

            // ── Snap do tic-tac final ────────────────────────────────────────
            // A gravação termina antes do muro curto final. Normaliza o estado
            // do rival com os mesmos valores usados pelo ghost de teste para
            // garantir a entrada consistente no wall-run/ejeção do tic-tac.
            const RACE_TICTAC_SNAP_X = 36260;
            const _rivalCXSnap = _rival.x + _rival.w / 2;
            if (
              !raceTictacSnapDoneRef.current &&
              !isGhostReplayActive(_rival) &&
              _rivalCXSnap >= RACE_TICTAC_SNAP_X - 80 &&
              _rivalCXSnap < RACE_TICTAC_SNAP_X + 420
            ) {
              raceTictacSnapDoneRef.current = true;
              _rival.y = GROUND_Y - PLAYER_H;
              _rival.vy = 0;
              _rival.vx = PLAYER_SPEED;
              _rival.onGround = true;
              _rival.jumpCount = 0;
              _rival.doubleJumpReady = false;
              _rival.isWallRunning = false;
              _rival.isWallClimbUp = false;
              _rival.isWallHanging = false;
              _rival.isSideFlipping = false;
              _rival.isRolling = false;
            }

            stepGhostPlayer(
              _rival,
              _rivalPlats,
              dt,
              spawnP,
              // Com o drone ativo, o rival usa a mesma física da História:
              // as caixas do ferro-velho são paredes e ele espera os tiros
              // abrirem o caminho. A exceção allowBoxClimb só existe na
              // Corrida sem drone; no trecho final ela continua desligada
              // para permitir a ejeção lateral do tic-tac.
              !gs.raceDroneEnabled && _rival.x < 35000,
              _prioritizeUpperJunkyardBox,
            );

            // Checkpoints próprios do rival (mesmos X do modo história)
            if (gs.raceCheckpointsEnabled && _rival.x > 21720 && raceCheckpointXRef.current < 21720) {
              raceCheckpointXRef.current = _rival.x;
            }
            if (gs.raceCheckpointsEnabled && _rival.x > 30598 && raceCheckpointXRef.current < 30598) {
              raceCheckpointXRef.current = _rival.x;
            }

            // Rival cruzou o muro final antes do jogador → derrota
            const RIVAL_FINISH_X = 36346;
            if (_rival.x + _rival.w > RIVAL_FINISH_X && gs.gamePhase === 'playing') {
              gs.raceRivalWins += 1;
              gs.raceRoundNumber = Math.min(gs.raceRoundNumber + 1, gs.raceRoundTarget * 2 - 1);
              const seriesOver = gs.raceRivalWins >= gs.raceRoundTarget;
              if (seriesOver) {
                raceRoundWinnerRef.current = 'rival';
                raceRoundLoserXRef.current = gs.player.x;
                gs.gamePhase = 'victory';
                gs.victoryTimer = 2400;
                stopBeat();
              } else {
                // O rival reinicia a volta imediatamente. Horácio continua no
                // mesmo frame e no mesmo estado, sem passar por victory, para
                // não interromper o movimento nem o tic-tac do jogador.
               racePlayerRef.current = createGhostPlayer(RACE_RIVAL_START_X, GROUND_Y - PLAYER_H);
                raceCheckpointXRef.current = 0;
                raceReplayArmedRef.current = false;
                raceTictacSnapDoneRef.current = false;
                raceRoundWinnerRef.current = null;
                raceRoundLoserXRef.current = gs.player.x;
                raceInterRoundTransitionRef.current = false;
              }
            }
          }
        }

        // ── Corrida online: envia minha posição e vigia o fim do oponente ──
        if (onlineActiveRef.current && gs.gameMode === 'race') {
          const _nowMs = performance.now();
          if (!onlineFinishedRef.current && _nowMs - onlineLastSnapshotSentRef.current >= 33) {
            onlineLastSnapshotSentRef.current = _nowMs;
            onlineClientRef.current?.sendSnapshot({
              x: gs.player.x,
              y: gs.player.y,
              vx: gs.player.vx,
              vy: gs.player.vy,
              facingRight: gs.player.facingRight,
              onGround: gs.player.onGround,
              state: gs.player.state,
              health: gs.player.health,
              checkpointX: gs.storyCheckpointX,
              t: Math.round(gs.time),
              // Pose: sem isto o rival via o rolamento com o sprite errado
              // (agachado pequeno) — o drawPlayer usa estas flags/timers.
              isRolling: gs.player.isRolling,
              autoRoll: gs.player.autoRoll,
              rollTimer: Math.round(gs.player.rollTimer),
              landingCrouch: gs.player.landingCrouch,
              isCrouching: gs.player.isCrouching,
              isSideFlipping: gs.player.isSideFlipping,
              sideFlipTimer: Math.round(gs.player.sideFlipTimer),
              wallFlipTimer: Math.round(gs.player.wallFlipTimer),
              touchingLadder: gs.player.touchingLadder,
              isWallRunning: gs.player.isWallRunning,
              wallSide: gs.player.wallSide,
              isWallClimbUp: gs.player.isWallClimbUp,
              isWallHanging: gs.player.isWallHanging,
              wallClimbTimer: Math.round(gs.player.wallClimbTimer),
              wallClimbAdjustedDuration: Math.round(gs.player.wallClimbAdjustedDuration),
              wallX: Math.round(gs.player.wallX),
              wallTopY: Math.round(gs.player.wallTopY),
              kongVaultPhase: gs.player.kongVaultPhase,
              kongVaultIsObstacle: gs.player.kongVaultIsObstacle,
              animFrame: gs.player.animFrame,
              invincible: gs.player.invincible,
            });
          }
          // O oponente já terminou e eu não terminei em 90 s: desisto, para
          // a partida não travar — o servidor decide o resultado.
          if (
            !onlineFinishedRef.current &&
            onlineOpponentFinishedAtRef.current !== null &&
            Date.now() - onlineOpponentFinishedAtRef.current > ONLINE_OPPONENT_FINISH_TIMEOUT_MS
          ) {
            onlineFinishedRef.current = true;
            onlineAwaitingResultRef.current = true;
            onlineClientRef.current?.sendFinish(null, true);
          }
        }

        // ── Sons de pulo e pouso ─────────────────────────────────────────────
        if (gs.player.jumpCount > _prevJumpCount) {
          if (gs.player.jumpCount === 2) playDoubleJump();
          else playJump();
        }
        if (!_prevOnGround && gs.player.onGround && _prevVy > 4) {
          playLand(_prevVy > 10 ? 0.45 : 0.28);
        }

        // ── Passadas do Horácio (modo história, teste simples e teste real) ──
        // Um único bloco cobre os 3 modos pois todos passam por gamePhase==='playing'
        if (gs.player.state === 'run' && gs.player.onGround) {
          playerStepTimerRef.current += dt;
          if (playerStepTimerRef.current >= 650) {
            playerStepTimerRef.current %= 650;
            playPlayerStep(0.38 * horacioVolumeRef.current);
          }
        } else {
          // Reseta cheio: próxima corrida dispara o 1º passo imediatamente
          playerStepTimerRef.current = 650;
        }
        // Passos correndo (arquivo do Cris): só correndo no chão,
        // abaixo da respiração (0,38).
        updateFootsteps('f1prata', gs.player.state === 'run' && gs.player.onGround,
          290, dt, 0.2);

        // ── Pneus amortecedores: destrói ao pousar em cima ──────────────────
        if (!_prevOnGround && gs.player.onGround && _prevVy > 3) {
          const ph = gs.player.h;
          const feetY = gs.player.y + ph;
          for (let _ci = 0; _ci < gs.platforms.length; _ci++) {
            const _cp = gs.platforms[_ci];
            if (_cp.type !== 'tireHideout') continue;
            if (Math.abs(feetY - _cp.y) > 12) continue;
            if (gs.player.x + gs.player.w <= _cp.x || gs.player.x >= _cp.x + _cp.w) continue;
            // Som de impacto em qualquer tireHideout ao cair
            const _tireIndVol = (typeof _cp.sfxVolume === 'number' && isFinite(_cp.sfxVolume)) ? _cp.sfxVolume : 1;
            playTireHit(0.7 * _tireIndVol * (sfxCategoryVolumesRef.current['tire'] ?? 1));
            if (!_cp.cushionOnLand) continue;
            if (gs.destroyedTireIndices.includes(_ci)) continue;
            gs.destroyedTireIndices.push(_ci);
            gs.screenShake = 3;
            spawnRollingTiresFromHideout(_cp, gs.player.vx, gs.flyingTires);
          }
        }

        // Camera follows player
        const targetCamX = gs.player.x - CANVAS_W * CAMERA_LEAD_X;
        gs.camera.x += (targetCamX - gs.camera.x) * 0.1;
        if (gs.camera.x < 0) gs.camera.x = 0;
        const targetCamY = Math.min(0, gs.player.y - CANVAS_H * 0.38) + playCamFreeYRef.current;
        gs.camera.y += (targetCamY - gs.camera.y) * 0.12;
        if (Math.abs(gs.camera.y) < 0.5) gs.camera.y = 0;

        // Toggle drone com Z no modo de teste do editor
        if (gs.gameMode === 'wall-test' && zJustPressed.current) {
          zJustPressed.current = false;
          editorDroneEnabledRef.current = !editorDroneEnabledRef.current;
          if (editorDroneEnabledRef.current) {
            // Spawna drone perto do jogador
            gs.drone.x = gs.player.x + 200;
            gs.drone.y = gs.player.y - 120;
            gs.drone.vx = 0;
            gs.drone.vy = 0;
            gs.drone.shootTimer = SHOOT_COOLDOWN * 2;
            gs.bullets = [];
          } else {
            gs.bullets = [];
          }
        } else {
          zJustPressed.current = false;
        }

        // Toggle gravação de inputs com R — funciona em qualquer modo de jogo
        if (gs.gamePhase === 'playing' && rJustPressed.current) {
          if (!isRecordingRef.current) {
            // Inicia gravação
            isRecordingRef.current = true;
            playerRecordingBufferRef.current = [];
            playerRecordingStartPosRef.current = { x: gs.player.x, y: gs.player.y };
          } else {
            // Para gravação e salva
            isRecordingRef.current = false;
            const frames = playerRecordingBufferRef.current;
            ghostReplayFramesRef.current = frames;
            // Atualiza o piloto automático na hora — sem precisar recarregar a página
            ghostAutoReplayDataRef.current  = frames;
            ghostAutoReplayStartXRef.current = playerRecordingStartPosRef.current.x;
            ghostAutoReplayStartYRef.current = playerRecordingStartPosRef.current.y;
            fetch('/__editor/save-player-recording', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                startX: playerRecordingStartPosRef.current.x,
                startY: playerRecordingStartPosRef.current.y,
                frames,
                savedAt: new Date().toISOString(),
              }),
            }).catch(() => { /* best-effort */ });
          }
        }
        rJustPressed.current = false;

        // Grava inputs do jogador frame a frame enquanto gravação ativa
        if (isRecordingRef.current && gs.gamePhase === 'playing') {
          playerRecordingBufferRef.current.push({ ...effectiveKeys });
        }

        // Toggle ghost com G no modo de teste do editor (wall-test OU teste real via /)
        if ((gs.gameMode === 'wall-test' || editorRealStoryModeRef.current) && gJustPressed.current) {
          ghostEnabledRef.current = !ghostEnabledRef.current;
          if (ghostEnabledRef.current) {
            // Salva checkpoint na posição atual do Horácio e limpa histórico anterior
            ghostSpawnRef.current = { x: gs.player.x, y: gs.player.y };
            const _newGhost = createGhostPlayer(gs.player.x, gs.player.y);
            // NÃO carrega o recording aqui — o piloto automático dispara no startX
            // exato da gravação. Carregar aqui faria o ghost replay do lugar errado.
            ghostAutoReplayArmedRef.current = false; // libera trigger para nova run
            ghostPlayerRef.current = _newGhost;
            ghostTrailRef.current = [];
            ghostDeathMarkersRef.current = [];
            ghostTrailTickRef.current = 0;
            ghostLastDecisionRef.current = 'IDLE';
            // Reset dos checkpoints próprios do ghost
            ghostCheckpointXRef.current = 0;
            ghostCp1PassedRef.current = false;
            ghostCp2PassedRef.current = false;
          } else {
            ghostPlayerRef.current = null;
            ghostTrailRef.current = [];
            ghostDeathMarkersRef.current = [];
            ghostLastDecisionRef.current = 'IDLE';
          }
        }
        gJustPressed.current = false;

        const _droneActive =
          (gs.gameMode !== 'wall-test' || editorDroneEnabledRef.current) &&
          !(gs.gameMode === 'race' && !gs.raceDroneEnabled);
        if (_droneActive) {
          const _prevBulletCount = gs.bullets.length;
          // Modo corrida com drone: aponta sempre para o corredor vivo que
          // estiver mais à frente. Se o líder morrer, o alvo troca para o
          // outro corredor imediatamente — nunca acompanha o respawn.
          let _raceDroneTarget: Player | undefined;
          if (gs.gameMode === 'race' && gs.raceDroneEnabled && racePlayerRef.current) {
            const _racePlayer = racePlayerRef.current as Player;
            _raceDroneTarget = getRaceLeader(
              gs.player,
              _racePlayer,
              raceDroneLeaderRef.current,
            );
            raceDroneLeaderRef.current = _raceDroneTarget === _racePlayer ? 'rival' : 'player';
          }
          raceDroneTargetRef.current = _raceDroneTarget ?? gs.player;
          const shakeAmount = updateDrone(
            gs.drone,
            gs.player,
            gs.bullets,
            dt,
            spawnP,
            droneSolidPlatsRef.current,
            undefined,
            undefined,
            _raceDroneTarget,
          );
          if (shakeAmount > 0) gs.screenShake = shakeAmount;
          if (gs.bullets.length > _prevBulletCount) {
            // Só toca se o drone estiver visível na tela de Horácio;
            // fora do viewport = silêncio total (realismo espacial)
            const _droneScreenX = gs.drone.x - gs.camera.x;
            if (_droneScreenX > -DRONE_W && _droneScreenX < CANVAS_W + DRONE_W) {
              playDroneShot();
            }
          }

          gs.bullets = updateBullets(gs.bullets, gs.player, gs.platforms, dt, () => {
            gs.screenShake = 6;
            for (let i = 0; i < 8; i++) spawnP(gs.player.x + PLAYER_W / 2, gs.player.y + PLAYER_H / 2, '#cc2222');
            playHit();
          }, gs.destroyedBoxIndices, gs.particles, gs.fallingBoxes, gs.flyingTires, gs.destroyedTireIndices,
          gs.bystanders, (bx: number, by: number, vol: number) => {
            gs.screenShake = 4;
            for (let i = 0; i < 10; i++) spawnP(bx, by, i % 2 === 0 ? '#cc1111' : '#881111');
            playNpcScream(0.18 * vol);
          }, (_vol: number) => { playTireHit(0.7 * (sfxCategoryVolumesRef.current['tire'] ?? 1)); }, (_vol: number) => { playBoxHit(0.7 * (sfxCategoryVolumesRef.current['box'] ?? 1)); },
          (_vol: number) => { playMetalHit(0.7 * _vol * (sfxCategoryVolumesRef.current['obstacle'] ?? 0.5)); },
          spatialGridRef.current, platformIndexMapRef.current,
          (_vol: number) => { playCarHit(0.7 * _vol * (sfxCategoryVolumesRef.current['car'] ?? 1)); },
          gs.gameMode === 'race' && racePlayerRef.current ? [racePlayerRef.current as Player] : []);

          updateFallingBoxes(gs.fallingBoxes, gs.platforms, gs.destroyedBoxIndices, gs.destroyedTireIndices);
          updateFlyingTires(gs.flyingTires);
        }

        // Fade do som do cachorro por distância
        if (gs.dogs.length > 0) {
          const _dog = gs.dogs[0];
          const _dist = Math.hypot(
            (_dog.x + _dog.w / 2) - (gs.player.x + PLAYER_W / 2),
            (_dog.y + _dog.h / 2) - (gs.player.y + PLAYER_H / 2),
          );
          updateDogAmbient(_dist);
        }

        updateDogs(
          gs.dogs, gs.player, dt,
          (target: Player, _vol: number) => {
            gs.screenShake = 5;
            for (let i = 0; i < 6; i++) {
              spawnP(target.x + target.w / 2, target.y + target.h / 2, '#cc2222');
            }
            if (target === gs.player) {
              playDogBite(0.6 * (sfxCategoryVolumesRef.current['dog'] ?? 1));
            }
          },
          () => { /* growl periódico silenciado — som ambiente já cobre */ },
          gs.gameMode === 'race' && racePlayerRef.current ? [racePlayerRef.current] : [],
        );

        updateBystanders(gs.bystanders, gs.player, gs.drone, gs.droneIntroduced, dt, (spriteId, vol) => {
          playCrowdPanic(0.32);
          const baseVol = spriteId === 2 ? 0.10 : 0.42;
          playBystanderScream(spriteId, baseVol * vol);
        });
        // Decrementa deadTimer e remove NPCs que já desapareceram
        for (const by of gs.bystanders) {
          if (by.state === 'dead') by.deadTimer = Math.max(0, by.deadTimer - dt);
        }
        gs.bystanders = gs.bystanders.filter(by => by.state !== 'dead' || by.deadTimer > 0);
        // Para o som de pânico quando não há mais bystanders ativos
        if (gs.bystanders.length === 0) stopCrowdPanic();

        // ── Gritos ambientes na zona da vila (x 25909–32000) ────────────────
        const VILLAGE_ZONE_START = 25909;
        const VILLAGE_ZONE_END   = 32000;
        if (
          gs.player.x > VILLAGE_ZONE_START &&
          gs.player.x < VILLAGE_ZONE_END &&
          gs.player.state !== 'dead'
        ) {
          gs.villageScreamTimer -= dt;
          if (gs.villageScreamTimer <= 0) {
            // Grito real de pessoa (MP3 gerado por IA), vol abaixo da música (0.41)
            playRealScream(0.28);
            // Intervalo aleatório 1.8s–5s para soar orgânico
            gs.villageScreamTimer = 1800 + Math.random() * 3200;
          }
        } else {
          gs.villageScreamTimer = 0;
        }

        gs.particles = updateParticles(gs.particles, dt);

        if (gs.screenShake > 0) gs.screenShake = Math.max(0, gs.screenShake - 0.4);

        // ── Bônus de vida ao sair do ferro velho ───────────────────────────
        // Na Corrida, checkpoints desligados impedem apenas o respawn neles;
        // a recompensa de sangue continua sendo concedida ao atravessá-los.
        const POST_JUNKYARD_HEALTH_TRIGGER_X = 21720;
        if (
          (gs.gameMode === 'story' || gs.gameMode === 'race') &&
          !gs.postJunkyardHealthGiven &&
          gs.player.x > POST_JUNKYARD_HEALTH_TRIGGER_X &&
          gs.player.state !== 'dead'
        ) {
          gs.postJunkyardHealthGiven = true;
          gs.storyCheckpointX = gs.player.x;
          playCheckpoint();
          if (gs.player.health < gs.player.maxHealth) {
            gs.player.health = Math.min(gs.player.health + 1, gs.player.maxHealth);
            gs.screenShake = 2;
            for (let i = 0; i < 12; i++) {
              spawnP(
                gs.player.x + PLAYER_W / 2 + (Math.random() - 0.5) * 30,
                gs.player.y + PLAYER_H / 2 + (Math.random() - 0.5) * 20,
                i % 3 === 0 ? '#60cc60' : i % 3 === 1 ? '#3ea850' : '#a0e870',
              );
            }
          }
        }

        // ── Segundo checkpoint: muro x:30578, após o prédio de escada ──
        const SECOND_CP_TRIGGER_X = 30598; // borda direita do muro (x:30578 + w:20)
        if (
          (gs.gameMode === 'story' || gs.gameMode === 'race') &&
          !gs.secondCheckpointGiven &&
          gs.player.x > SECOND_CP_TRIGGER_X &&
          gs.player.state !== 'dead'
        ) {
          gs.secondCheckpointGiven = true;
          gs.storyCheckpointX = gs.player.x;
          playCheckpoint();
          if (gs.player.health < gs.player.maxHealth) {
            gs.player.health = Math.min(gs.player.health + 1, gs.player.maxHealth);
            gs.screenShake = 2;
            for (let i = 0; i < 12; i++) {
              spawnP(
                gs.player.x + PLAYER_W / 2 + (Math.random() - 0.5) * 30,
                gs.player.y + PLAYER_H / 2 + (Math.random() - 0.5) * 20,
                i % 3 === 0 ? '#60cc60' : i % 3 === 1 ? '#3ea850' : '#a0e870',
              );
            }
          }
        }

        // ── Checkpoints do editor: qualquer CP da lista vira ponto de respawn ──
        // Antes só os dois gatilhos fixos (21720 e 30598) mudavam o
        // storyCheckpointX; os CPs criados/movidos no editor ficavam só nos
        // botões do editor e não tinham efeito no jogo — morrer depois de um
        // CP novo voltava no CP fixo anterior. Agora, ao cruzar um CP do
        // editor, ele vira o ponto de respawn (sem bônus de vida, que continua
        // só nos dois gatilhos fixos). Vale no modo história e na corrida.
        if (
          (gs.gameMode === 'story' || gs.gameMode === 'race') &&
          gs.player.state !== 'dead'
        ) {
          const editorCps = editorCustomCheckpointsRef.current;
          let bestCpX = gs.storyCheckpointX;
          for (const cp of editorCps) {
            if (gs.player.x > cp.x && cp.x > bestCpX) bestCpX = cp.x;
          }
          if (bestCpX > gs.storyCheckpointX) {
            gs.storyCheckpointX = bestCpX;
            playCheckpoint();
          }
        }

        // ── Trigger de vitória: Horácio passou o muro final ──
        const VICTORY_TRIGGER_X = 36346; // borda direita do muro (x:36321 + w:25)
        if ((!editorTestModeRef.current || editorRealStoryModeRef.current) && gs.player.x + PLAYER_W > VICTORY_TRIGGER_X && gs.player.state !== 'dead' && gs.player.onGround) {
          if (onlineActiveRef.current && !onlineFinishedRef.current) {
            // ONLINE: cruzei a chegada — envio meu tempo ao servidor e
            // espero o resultado dele. Não declaro vitória local nem envio
            // ao ranking assíncrono: o vencedor é decidido pelo servidor
            // quando os dois terminarem (ou por W.O.). O victoryTimer fica
            // travado alto para a tela de vitória não aparecer antes do
            // resultado; onRoundResult baixa ele para 2400.
            onlineFinishedRef.current = true;
            onlineAwaitingResultRef.current = true;
            raceRoundWinnerRef.current = 'player';
            raceRoundLoserXRef.current = racePlayerRef.current?.x ?? 80;
            onlineClientRef.current?.sendFinish(Math.round(gs.time), false);
            gs.gamePhase = 'victory';
            gs.victoryTimer = 3600000;
            stopBeat();
            playVictory();
          } else if (!onlineActiveRef.current) {
          let raceSeriesOver = true;
          if (gs.gameMode === 'race') {
            raceRoundWinnerRef.current = 'player';
            raceRoundLoserXRef.current = racePlayerRef.current?.x ?? 80;
            gs.racePlayerWins += 1;
            gs.raceRoundNumber = Math.min(gs.raceRoundNumber + 1, gs.raceRoundTarget * 2 - 1);
            raceSeriesOver = gs.racePlayerWins >= gs.raceRoundTarget;
            if (!raceSeriesOver) {
              // Round intermediário: não mostra a animação de vitória.
              // O próximo frame já reposiciona o vencedor para a nova volta.
              gs.gamePhase = 'victory';
              gs.victoryTimer = 0;
              raceInterRoundTransitionRef.current = true;
            }
          }
          if (raceSeriesOver) {
            gs.gamePhase = 'victory';
            gs.victoryTimer = gs.gameMode === 'race' ? 2400 : 3600;
            stopBeat();
            playVictory();
          }
          }
        }

        // ── Grito ao cair no buraco (pés 30px abaixo do chão = entrou no pothole) ─
        if (gs.gamePhase === 'playing' && gs.player.y + PLAYER_H > GROUND_Y + 30 && !pitFallSoundPlayedRef.current) {
          pitFallSoundPlayedRef.current = true;
          playGritoBuraco(0.42);
        }
        // Reseta o flag quando o jogador volta completamente acima do chão (após respawn)
        if (gs.player.y + PLAYER_H < GROUND_Y) {
          pitFallSoundPlayedRef.current = false;
        }

        // ── Som de morte (suprimido em mortes por buraco — grito já tocou) ──
        if (_prevPlayerState !== 'dead' && gs.player.state === 'dead' && !pitFallSoundPlayedRef.current) {
          playDeath();
        }

        // [MODO DE MORTE 2 — stand-by] Registra saúde enquanto vivo para uso no respawn
        // Para ativar: descomente esta linha E troque o bloco do checkpoint abaixo
        // pelo bloco "MODO DE MORTE 2" documentado mais abaixo.
        // if (gs.player.state !== 'dead') playerHealthBeforeDeathRef.current = gs.player.health;

        if (gs.player.state === 'dead') {
          if (editorTestModeRef.current && !editorRealStoryModeRef.current) {
            // Modo teste do editor (wall-test): respawna no ponto escolhido pelo editor
            const newState = makeInitialState('story');
            newState.gameMode = 'wall-test';
            newState.gamePhase = 'playing';
            newState.player.x = editorLastSpawnXRef.current;
            newState.player.y = editorLastSpawnYRef.current;
            newState.player.vx = 0;
            newState.player.vy = 0;
            newState.camera.x = Math.max(0, editorLastSpawnXRef.current - CANVAS_W * CAMERA_LEAD_X);
            clearKeys();
            gsRef.current = newState;
          } else if (gs.gameMode === 'race') {
            // ── Modo corrida: consome vida, rival segue correndo ──────────
            gs.lives = (gs.lives ?? PLAYER_LIVES) - 1;
            if (gs.lives <= 0) {
              // Sem vidas no online = desistência: o servidor dá a vitória
              // ao oponente (o resultado chega em onRoundResult).
              if (onlineActiveRef.current && !onlineFinishedRef.current) {
                onlineFinishedRef.current = true;
                onlineAwaitingResultRef.current = true;
                try { onlineClientRef.current?.sendFinish(null, true); } catch { /* ignore */ }
              }
              gs.gamePhase = 'gameover';
            } else {
              const _raceCpX = gs.raceCheckpointsEnabled && gs.storyCheckpointX > 0
                ? gs.storyCheckpointX
                : 80;
              const _raceLives = gs.lives;
              const _raceTime = gs.time;
              const newState = makeInitialState('race');
              newState.gamePhase = 'playing';
              newState.time = _raceTime;
              newState.lives = _raceLives;
              newState.storyCheckpointX = _raceCpX;
              newState.player.x = _raceCpX;
              newState.player.y = GROUND_Y - PLAYER_H;
              newState.player.vx = 0;
              newState.player.vy = 0;
              // Proteção de spawn: 2,5 s invencível ao renascer, para o
              // jogador ter tempo de sair do checkpoint antes do próximo tiro.
              newState.player.invincible = true;
              newState.player.invincibleTimer = 2500;
              newState.camera.x = Math.max(0, _raceCpX - CANVAS_W * CAMERA_LEAD_X);
              // O drone é uma entidade independente da corrida: preserva a
              // posição e o impulso atuais em vez de nascer junto do jogador.
              // (O drone mira no líder — quem respawnou está atrás, então o
              // drone vai atrás de quem está na frente, não campa o CP.)
              newState.drone.x = gs.drone.x;
              newState.drone.y = gs.drone.y;
              newState.drone.vx = gs.drone.vx;
              newState.drone.vy = gs.drone.vy;
              newState.drone.stuckTimer = gs.drone.stuckTimer;
              newState.drone.stuckLastX = gs.drone.stuckLastX;
              newState.raceDroneEnabled = raceDroneEnabledRef.current;
              newState.raceCheckpointsEnabled = raceCheckpointsEnabledRef.current;
              newState.raceRoundTarget = gs.raceRoundTarget;
              newState.raceRoundNumber = gs.raceRoundNumber;
              newState.racePlayerWins = gs.racePlayerWins;
              newState.raceRivalWins = gs.raceRivalWins;
              clearKeys();
              gsRef.current = newState;
              // Rival continua independentemente — racePlayerRef é preservado
            }
          } else {
            // ── Modo história: consome uma vida ──────────────────────────
            gs.lives = (gs.lives ?? PLAYER_LIVES) - 1;

            if (gs.lives <= 0) {
              // Sem vidas → Game Over
              gs.gamePhase = 'gameover';
            } else if (gs.storyCheckpointX > 0) {
              // Tem checkpoint: respawna com vida cheia, preserva vidas restantes
              const livesLeft = gs.lives;
              const cpX = gs.storyCheckpointX;
              const wasJunkyard = gs.junkyardHealthGiven;
              const wasPostJunkyard = gs.postJunkyardHealthGiven;
              const savedTime = gs.time; // cronômetro continua
              const newState = makeInitialState('story');
              newState.gamePhase = 'playing';
              newState.time = savedTime;
              newState.lives = livesLeft;
              newState.player.x = cpX;
              newState.player.y = GROUND_Y - PLAYER_H;
              newState.player.vx = 0;
              newState.player.vy = 0;
              newState.camera.x = Math.max(0, cpX - CANVAS_W * CAMERA_LEAD_X);
              // Preserva progresso de flags já conquistadas
              newState.junkyardHealthGiven = wasJunkyard;
              newState.postJunkyardHealthGiven = wasPostJunkyard;
              newState.secondCheckpointGiven = gs.secondCheckpointGiven;
              newState.storyCheckpointX = cpX;
              // Drone aparece atrás do Horácio em vez de no início do mapa
              newState.drone.x = cpX - 320;
              newState.drone.y = GROUND_Y - 200;
              newState.drone.stuckLastX = cpX - 320;
              clearKeys();
              gsRef.current = newState;
            } else {
              // Sem checkpoint: reinicia do início, mantém cronômetro e vidas
              const livesLeft = gs.lives;
              const savedTime = gs.time;
              resetGame('story');
              if (gsRef.current) {
                gsRef.current.time = savedTime;
                gsRef.current.lives = livesLeft;
              }
            }
          }
        }

        spaceJustPressed.current = false;
        editorSpawnJustPressed.current = false;
      } else if (gs.gamePhase === 'fase2') {
        // ── Fase 2 — Sangue Frio (estado/update próprios em fase2.ts) ──
        const f2 = fase2Ref.current;
        if (f2) {
          const _wDive =
            (keys.down && keys.space);
          const { action, events } = updateFase2(f2, {
            keys: _wDive ? { ...keys, dive: true } : keys,
            confirm: spaceJustPressed.current || enterJustPressed.current,
            esc: escJustPressed.current,
            navUp: pauseUpJustPressed.current,
            navDown: pauseDownJustPressed.current,
            click: fase2ClickRef.current,
          }, dt, {
            updatePlayer: (p, k, plats, d, spawnP) => updatePlayer(p, k, plats, d, spawnP),
            updateDrone: (dr, pl, bl, d, spawnP, plats) => updateDrone(dr, pl, bl, d, spawnP, plats),
            spawnParticle: spawnParticleHelper,
          });
          handleFase2Events(events);
          // Voz dos balões (Jay/Prata): drena os textos que o say() enfileirou
          for (const text of f2.pendingSpeechVoices.splice(0)) {
            const src = FASE2_JAY_VOICE_SRCS[text] ?? FASE2_PRATA_VOICE_SRCS[text];
            if (src) playFase2Voice(src);
          }
          if (f2.screen === 'paused') pauseDenteVoices(); else resumeDenteVoices();
          // Respiração correndo: Prata igual à Fase 1 (650ms); Jay
          // companheira com voz feminina, mais baixa (furtividade).
          // Cena automática/pausa/fim silenciam o ciclo.
          const _f2Live = f2.screen === 'playing' && !f2.scripted;
          updateBreath('f2prata', _f2Live && f2.player.state === 'run' && f2.player.onGround,
            650, dt, playPlayerStep, 0.38);
          updateBreath('f2jay', _f2Live && f2.jay.body.state === 'run' && f2.jay.body.onGround,
            650, dt, playJayBreath, 0.28);
          // Passos: mais baixos que a respiração e que a Fase 1
          // (furtividade — não cobrir os sons de detecção).
          updateFootsteps('f2prata', _f2Live && f2.player.state === 'run' && f2.player.onGround,
            290, dt, 0.16);
          updateFootsteps('f2jay', _f2Live && f2.jay.body.state === 'run' && f2.jay.body.onGround,
            290, dt, 0.1);
          // Ambiente da furtividade (Cris, 2026-12-28): laser A só o
          // mais perto, hum só com o feixe aceso e zap nas bordas;
          // drone patrulha A posicional no trecho 1. Pausa/cena
          // automática/morte/fim calam (enabled=false), sem zap ao voltar.
          {
            const amb = fase2AmbientAt(f2);
            const prev = fase2LaserPrevRef.current;
            const edge = _f2Live && prev?.enabled && prev.index === amb.laserIndex &&
              prev.active !== amb.laserActive
              ? (amb.laserActive ? 'on' as const : 'off' as const) : null;
            fase2LaserPrevRef.current = { index: amb.laserIndex, active: amb.laserActive, enabled: _f2Live };
            updateFase2Ambient({
              enabled: _f2Live,
              laserActive: amb.laserActive, laserDist: amb.laserDist,
              laserPan: amb.laserPan, laserEdge: edge,
              patrolActive: amb.patrolActive, patrolDist: amb.patrolDist,
              patrolPan: amb.patrolPan,
            });
          }
          duckMusic(f2.screen === 'paused');
          // Sincroniza a casca (drawPlayer/drawDrone leem o gs)
          gs.bullets = f2.bullets;
          gs.particles = f2.particles;
          gs.time = f2.time;
          gs.lives = f2.lives;
          gs.screenShake = f2.shake;
          if (action === 'restart') {
            duckMusic(false);
            startFase2(true);
          } else if (action === 'menu') {
            stopFase2Ambient();
            fase2LaserPrevRef.current = null;
            fase2Ref.current = null;
            menuFocusRef.current = 0;
            resetToMenu();
            // Para a música da fase antes de pedir a do menu: sem isto
            // startBeat() retorna cedo (_beatOn) e ela vaza p/ o menu.
            stopBeat();
            duckMusic(false);
            if (!menuMutedRef.current) {
              setMusicType(menuMusicType());
              startBeat();
            }
          }
        }
        // Consome TODOS os *JustPressed: nada vaza p/ menu/editor/treino
        fase2ClickRef.current = null;
        spaceJustPressed.current = false;
        enterJustPressed.current = false;
        escJustPressed.current = false;
        pauseUpJustPressed.current = false;
        pauseDownJustPressed.current = false;
        raceLeftJustPressed.current = false;
        raceRightJustPressed.current = false;
        editorJustPressed.current = false;
        editorSpawnJustPressed.current = false;
        optionsJustPressed.current = false;
        trainingJustPressed.current = false;
        zJustPressed.current = false;
        gJustPressed.current = false;
        rJustPressed.current = false;
      } else if (gs.gamePhase === 'fase3') {
        // ── Fase 3 (cap. 5) — estado/update próprios em fase3.ts ──
        const f3 = fase3Ref.current;
        if (f3 && escJustPressed.current && f3.act !== 'intro' && f3.act !== 'fim'
          && f3.act !== 'gameover' && f3.act !== 'respawn') {
          // ESC = pausa igual à Fase 1 (Cris, 2026-12-22): congela
          // a Fase 3 onde está, menu de pausa por cima; ESC de novo
          // ou CONTINUAR retoma exatamente daqui. Nas caixas de
          // contexto o ESC segue pulando p/ o tiroteio.
          escJustPressed.current = false;
          pauseSelection.current = 0;
          pauseDownJustPressed.current = false;
          pauseUpJustPressed.current = false;
          spaceJustPressed.current = false;
          enterJustPressed.current = false;
          pausedFromRef.current = 'fase3';
          pauseDenteVoices();
          stopLongWeaponSounds(); gs.gamePhase = 'paused';
        } else if (f3) {
          // dt do passo fixo vem em MILISSEGUNDOS (STEP_MS); a Fase 3
          // integra em SEGUNDOS — converter aqui. Sem isto ela rodava
          // ~3x acelerada (teto de 0,05s por passo de 16,7ms).
          const { action, events } = updateFase3(f3, {
            keys,
            confirm: spaceJustPressed.current || enterJustPressed.current,
            esc: escJustPressed.current,
            reload: rJustPressed.current,
            swap: swapJustPressedRef.current,
            click: fase2ClickRef.current,
            aimPoint: fase3AimRef.current,
            aimFire: fase3MouseHeldRef.current,
            aimStick: fase3AimStickRef.current,
            aimDir: fase3TouchAimRef.current,
            aimDirActive: fase3TouchAimRef.current.active,
            knife: knifeJustPressedRef.current,
            mouseMoved: fase3MouseMovedRef.current,
            knifeClick: knifeClickRef.current,
            characterVoices: characterVoicesRef.current,
          }, dt / 1000);
          handleFase3Events(events);
          // Respiração correndo: Jay 650ms, Palito 780ms (passo mais
          // lento c/ o rifle), Prata só quando corre p/ alcançar o
          // grupo (pose run), nunca agachado. Ativo e retaguarda só
          // respiram correndo no chão; volumes menores que a Fase 1
          // p/ dois correndo não estourarem a mix. Cena do Dente,
          // intro, respawn e fim silenciam (só no tiroteio).
          const _f3Live = f3.act === 'tiroteio';
          // 'runShoot' também é correr no chão (Jay atirando em
          // movimento): sem ela, a Jay quase nunca respirava/pisava
          // no tiroteio, que é onde ela mais corre (Cris, 2026-12-28).
          const _runGround = (a: typeof f3.jay) =>
            _f3Live && (a.pose === 'run' || a.pose === 'runShoot') && !a.climbing && !a.scrapClimb;
          updateBreath('f3jay', _runGround(f3.jay), 650, dt, playJayBreath, 0.34);
          updateBreath('f3palito', _runGround(f3.palito), 780, dt, playPalitoBreath, 0.36);
          updateBreath('f3prata', _runGround(f3.prata), 650, dt, playPlayerStep, 0.38);
          // Passos: ativo e retaguarda só correndo no chão; Prata só
          // ao acelerar p/ alcançar o grupo. Abaixo da respiração de
          // cada um, p/ dois correndo não estourarem a mix.
          updateFootsteps('f3jay', _runGround(f3.jay), 290, dt, 0.13);
          updateFootsteps('f3palito', _runGround(f3.palito), 350, dt, 0.14);
          updateFootsteps('f3prata', _runGround(f3.prata), 290, dt, 0.15);
          gs.screenShake = f3.shake;
          if (action === 'restart') {
            startFase3();
          } else if (action === 'menu') {
            stopDenteVoices();
            fase3Ref.current = null;
            menuFocusRef.current = 0;
            resetToMenu();
            stopBeat();
            duckMusic(false);
            if (!menuMutedRef.current) {
              setMusicType(menuMusicType());
              startBeat();
            }
          }
        }
        spaceJustPressed.current = false;
        enterJustPressed.current = false;
        escJustPressed.current = false;
        pauseUpJustPressed.current = false;
        pauseDownJustPressed.current = false;
        raceLeftJustPressed.current = false;
        raceRightJustPressed.current = false;
        editorJustPressed.current = false;
        editorSpawnJustPressed.current = false;
        optionsJustPressed.current = false;
        trainingJustPressed.current = false;
        zJustPressed.current = false;
        gJustPressed.current = false;
        rJustPressed.current = false;
        swapJustPressedRef.current = false;
        knifeJustPressedRef.current = false;
        fase3MouseMovedRef.current = false;
        knifeClickRef.current = false;
        fase2ClickRef.current = null;
      } else if (gs.gamePhase === 'fase4') {
        // ── Fase 4 (cap. 8) — estado/update próprios em fase4.ts ──
        const f4 = fase4Ref.current;
        const f4b = fase4bRef.current;
        const f4c = fase4cRef.current;
        if ((f4 || f4b || f4c) && escJustPressed.current
          && (f4 ? f4.act === 'ride' : f4b ? f4b.act === 'ride' : (f4c!.act === 'ride' || f4c!.act === 'orbit' || f4c!.act === 'chase'))) {
          // ESC = pausa igual à Fase 1/3: congela onde está, menu de
          // pausa por cima; retoma exato. Nas caixas/cena o ESC pula.
          escJustPressed.current = false;
          pauseSelection.current = 0;
          pauseDownJustPressed.current = false;
          pauseUpJustPressed.current = false;
          spaceJustPressed.current = false;
          enterJustPressed.current = false;
          pausedFromRef.current = 'fase4';
          if (canvasRef.current) canvasRef.current.style.cursor = '';
          setFase4Engine(false);
          setFase4Siren(false);
          stopFase4DroneLaser();
          stopLongWeaponSounds(); gs.gamePhase = 'paused';
        } else if (f4 || f4b || f4c) {
          const input4 = {
            keys,
            confirm: spaceJustPressed.current || enterJustPressed.current,
            esc: escJustPressed.current,
            reload: rJustPressed.current,
            click: fase2ClickRef.current,
            mouse: fase3AimRef.current,
          };
          const { action, events } = f4c
            ? updateFase4c(f4c, input4, dt / 1000)
            : f4b
              ? updateFase4b(f4b, input4, dt / 1000)
              : updateFase4(f4!, input4, dt / 1000);
          handleFase4Events(events);
          if (canvasRef.current) {
            canvasRef.current.style.cursor = f4c && f4c.act === 'chase' ? 'none' : '';
          }
          const st4 = (f4c ?? f4b ?? f4)!;
          setFase4Engine(st4.engineOn && !menuMutedRef.current, st4.speedNorm);
          setFase4Siren(st4.sirenOn && !menuMutedRef.current,
            f4 && f4.act === 'final' ? 0.85 : 0.55);
          gs.screenShake = st4.shake;
          if (action === 'restart') {
            if (canvasRef.current) canvasRef.current.style.cursor = '';
            if (f4c) startFase4c(); else if (f4b) startFase4b(); else startFase4();
          } else if (action === 'menu') {
            if (canvasRef.current) canvasRef.current.style.cursor = '';
            fase4Ref.current = null;
            fase4bRef.current = null;
            fase4cRef.current = null;
            setFase4Engine(false);
            setFase4Siren(false);
            menuFocusRef.current = 0;
            resetToMenu();
            stopBeat();
            duckMusic(false);
            if (!menuMutedRef.current) {
              setMusicType(menuMusicType());
              startBeat();
            }
          }
        }
        spaceJustPressed.current = false;
        enterJustPressed.current = false;
        escJustPressed.current = false;
        pauseUpJustPressed.current = false;
        pauseDownJustPressed.current = false;
        raceLeftJustPressed.current = false;
        raceRightJustPressed.current = false;
        editorJustPressed.current = false;
        editorSpawnJustPressed.current = false;
        optionsJustPressed.current = false;
        trainingJustPressed.current = false;
        zJustPressed.current = false;
        gJustPressed.current = false;
        rJustPressed.current = false;
        swapJustPressedRef.current = false;
        knifeJustPressedRef.current = false;
        fase2ClickRef.current = null;
      } else if (gs.gamePhase === 'training') {
        // ── Sala de Treino ───────────────────────────────────────────────────
        if (escJustPressed.current) {
          // ESC → volta direto ao menu inicial
          escJustPressed.current = false;
          spaceJustPressed.current = false;
          resetToMenu();
          showOptionsRef.current = false;
          gs.camera.x = 0; gs.camera.y = 0;
          gs.particles = [];
          // Retoma música do menu (chiptune), se não estiver mutado
          if (!menuMutedRef.current) {
            setMusicType(menuMusicType());
            startBeat();
          }
        } else {
          gs.time += dt;
          const spawnP = (x: number, y: number, color: string) =>
            spawnParticleHelper(gs.particles, x, y, color);
          const _wDive =
            (keys.down && keys.space);
          const _effKeys = _wDive ? { ...keys, dive: true } : keys;
          updatePlayer(gs.player, _effKeys, trainingPlatformsRef.current, dt, spawnP);
          gs.player.diveEnergy = DIVE_ENERGY_MAX; // ilimitado na sala de treino
          gs.player.health = PLAYER_MAX_HEALTH;   // HP infinito na sala de treino
          updateParticles(gs.particles, dt);

          // ── Detecção de movimentos corretos (flash verde + plim) ────────────────
          {
            const _p = gs.player;
            const _px = _p.x, _px2 = _p.x + _p.w, _py2 = _p.y + _p.h;
            // Dive roll (↓+ESPAÇO): zona 262–1880
            if (_p.isDivejumping && _px > 262 && _px < 1880) {
              if (!playerDiveFlashPlayedRef.current) { playerDiveFlashPlayedRef.current = true; diveCompletedRef.current = true; playerFlashTimerRef.current = 400; playBrilho(); }
            } else if (!_p.isDivejumping) {
              playerDiveFlashPlayedRef.current = false; // reseta para a próxima tentativa
            }
            // Side flip (zona drone 4900–6500) — só pisca/toca se esquivou de tiro de fato
            if (_p.sideFlipImmune && _px > 4900 && _px < 6500) {
              for (const _b of gs.bullets) {
                // Usa o mesmo critério de colisão do physics.ts (b±4 vs player box)
                if (_b.x - 4 < _px + _p.w && _b.x + 4 > _px && _b.y - 4 < _py2 && _b.y + 4 > _p.y) {
                  if (playerFlashTimerRef.current <= 0) { sideFlipCompletedRef.current = true; playerFlashTimerRef.current = 400; playBrilho(); }
                  break;
                }
              }
            }
            // Plataformas / paredes / obstáculos
            for (const _pl of trainingPlatformsRef.current) {
              if (_pl.type === 'ground' || _pl.endWall || _pl.noHint) continue;
              const _pl2 = _pl.x + _pl.w;
              const _ov = _px2 > _pl.x && _px < _pl2; // sobreposição horizontal
              let _hit = false;
              if (_pl.type === 'wall') {
                if (_pl.isLadder) {
                  if (_ov && _p.state === 'climb' && _p.touchingLadder && _p.vy !== 0) _hit = true;
                } else if (_pl.tictacWall) {
                  // Fase 1: player tocou a primeira parede do tic-tac — marca sequência, sem flash ainda
                  const _ttProx = _px2 >= _pl.x - 2 && _px <= _pl2 + 2;
                  if (_p.onTictacWall && _ttProx) ticTacPhase1Ref.current = true;
                  // Reset se voltar ao chão sem completar
                  if (_p.onGround && _px2 < _pl.x - 30) ticTacPhase1Ref.current = false;
                } else if (_pl.climbable && _pl.noHang) {
                  // Fase 2: só dispara se fase 1 aconteceu E player sai em wallflip da segunda parede
                  const _ttProx2 = _px2 >= _pl.x - 2 && _px <= _pl2 + 2;
                  if (ticTacPhase1Ref.current && _ttProx2 && _p.state === 'wallflip') {
                    _hit = true;
                    ticTacPhase1Ref.current = false;
                  }
                } else if (_pl.climbable && !_pl.noHang) {
                  // Fase 1: player está no wall run / subida — marca que o movimento aconteceu
                  // Cobre ambas as faces: esquerda (px2 encosta em pl.x) e direita (px encosta em pl2)
                  const _wallProx = _px2 >= _pl.x - 2 && _px <= _pl2 + 2;
                  if (_wallProx && (_p.isWallRunning || _p.state === 'wallrun' || _p.state === 'wallclimb'))
                    wallRunWasActiveRef.current = true;
                  // Fase 2: subida aconteceu → player entrou em jump/fall/wallflip perto do muro = cruzou
                  if (wallRunWasActiveRef.current &&
                      (_p.state === 'jump' || _p.state === 'fall' || _p.state === 'wallflip') &&
                      _px2 > _pl.x - 100 && _px < _pl2 + 100) {
                    _hit = true;
                    wallRunWasActiveRef.current = false;
                  }
                  // Reset quando volta ao chão longe do muro
                  if (_p.onGround && (_px2 < _pl.x - 50 || _px > _pl2 + 50))
                    wallRunWasActiveRef.current = false;
                } else if (!_pl.noHang) {
                  // Pulo: player em ar acima do muro
                  const _air = _p.state === 'jump' || _p.state === 'fall' || _p.state === 'divejump' || _p.state === 'wallflip';
                  if (_air && _ov && _py2 <= _pl.y + _pl.h * 0.6) _hit = true;
                }
              } else if (_pl.type === 'platform' && _pl.isRollUnder) {
                if (_ov && _p.isRolling) _hit = true;
              } else if (_pl.type === 'obstacle') {
                if (_p.kongVaultPhase === 'air' && _p.kongVaultIsObstacle) {
                  const _cx = (_px + _px2) / 2;
                  if (_cx > _pl.x - 20 && _cx < _pl2 + 20) {
                    // Kong vault: só valida com dive roll; monkey vault: qualquer kong vault serve
                    if (!_pl.isKongVault || _p.kongVaultFromDive) _hit = true;
                  }
                }
              }
              if (_hit && !(_pl.plimCooldown ?? 0 > 0)) { _pl.completed = true; _pl.plimCooldown = 800; _pl.flashTimer = 400; if (playerFlashTimerRef.current <= 0) { playerFlashTimerRef.current = 400; playBrilho(); } }
            }
            // Decrementa timers
            if (playerFlashTimerRef.current > 0)
              playerFlashTimerRef.current = Math.max(0, playerFlashTimerRef.current - dt);
            for (const _pl of trainingPlatformsRef.current) {
              if ((_pl.flashTimer ?? 0) > 0)
                _pl.flashTimer = Math.max(0, (_pl.flashTimer as number) - dt);
              if ((_pl.plimCooldown ?? 0) > 0)
                _pl.plimCooldown = Math.max(0, (_pl.plimCooldown as number) - dt);
            }
          }

          // ── Drone de treino: lógica EXCLUSIVA — NÃO usa updateDrone do jogo real ──
          // Fica parado no ar acima da zona, com hover suave. Nunca persegue o player.
          const TRAINING_DRONE_X = 5570;
          const TRAINING_DRONE_BASE_Y = 65;
          gs.drone.x = TRAINING_DRONE_X;
          gs.drone.y = TRAINING_DRONE_BASE_Y + Math.sin(gs.time * 0.002) * 8;
          gs.drone.vx = 0;
          gs.drone.vy = 0;
          gs.drone.propAngle = (gs.drone.propAngle + dt * 0.02) % (Math.PI * 2);
          gs.drone.wobble = Math.sin(gs.time * 0.003) * 0.04;
          // Atira assim que o drone fica visível na tela
          if (gs.player.x > 4800) {
            gs.drone.shootTimer -= dt;
            if (gs.drone.shootTimer <= 0) {
              gs.drone.shootTimer = SHOOT_COOLDOWN * 0.75 + Math.random() * 300;
              const _dcx = gs.drone.x + DRONE_W / 2;
              const _dcy = gs.drone.y + DRONE_H / 2;
              const _pdx = gs.player.x + gs.player.w / 2 - _dcx;
              const _pdy = gs.player.y + gs.player.h / 2 - _dcy;
              const _pdist = Math.sqrt(_pdx * _pdx + _pdy * _pdy);
              if (_pdist > 0) {
                const _spd = BULLET_SPEED * 0.75;
                gs.bullets.push({
                  x: _dcx, y: _dcy,
                  vx: (_pdx / _pdist) * _spd,
                  vy: (_pdy / _pdist) * _spd,
                  age: 0,
                });
                gs.screenShake = 2;
                for (let _i = 0; _i < 4; _i++) spawnP(_dcx, _dcy, '#ff4400');
              }
            }
            gs.bullets = updateBullets(
              gs.bullets, gs.player, trainingPlatformsRef.current, dt,
              () => { gs.screenShake = 4; playHit(); },
              [], gs.particles, [], [], [], [], () => {},
              undefined, undefined, undefined, null, null
            );
            // Sala de treino: Horácio nunca morre — restaura HP e estado após hit
            if (gs.player.state === 'dead' || gs.player.state === 'hurt') {
              gs.player.state = 'idle';
            }
            if (gs.player.health <= 0) {
              gs.player.health = PLAYER_MAX_HEALTH;
            }
          }
          // Câmera segue Horácio como no modo história, inclusive no eixo Y.
          // Isso mantém o personagem dentro da viewport depois do tic-tac.
          const _trainingTargetCamX = gs.player.x - CANVAS_W * CAMERA_LEAD_X;
          gs.camera.x += (_trainingTargetCamX - gs.camera.x) * 0.1;
          if (gs.camera.x < 0) gs.camera.x = 0;
          const _trainingTargetCamY = Math.min(0, gs.player.y - CANVAS_H * 0.38);
          gs.camera.y += (_trainingTargetCamY - gs.camera.y) * 0.12;
          if (Math.abs(gs.camera.y) < 0.5) gs.camera.y = 0;
        }
      } else if (gs.gamePhase === 'gameover') {
        // Com o painel de resultado online aberto, espaço não volta ao menu.
        if (onlinePanelOpenRef.current) {
          spaceJustPressed.current = false;
        } else if (spaceJustPressed.current) {
          // Volta ao menu inicial com vidas zeradas (estado fresco)
          stopBeat();
          stopDogAmbient();
          resetToMenu();
          spaceJustPressed.current = false;
        }
      } else if (gs.gamePhase === 'victory') {
        gs.victoryTimer = Math.max(0, gs.victoryTimer - dt);
        // ── Ranking online: série de corrida vencida → oferece o envio ──
        // Só na vitória da série (não entre rounds, nem na derrota): o
        // tempo final é gs.time, que para de contar ao sair de 'playing'
        // e é preservado entre rounds e respawns.
        if (
          gs.gameMode === 'race' &&
          !onlineSeriesRef.current &&
          gs.victoryTimer <= 0 &&
          raceRoundWinnerRef.current === 'player' &&
          gs.racePlayerWins >= gs.raceRoundTarget &&
          !rankingShownForSeriesRef.current
        ) {
          rankingShownForSeriesRef.current = true;
          const config: RankingRaceConfig = {
            rounds: gs.raceRoundTarget,
            droneEnabled: gs.raceDroneEnabled,
            checkpointsEnabled: gs.raceCheckpointsEnabled,
          };
          const timeMs = Math.round(gs.time);
          rankingPanelOpenRef.current = true;
          setRankingPending({ timeMs, config });
          setRankingSubmittedRank(null);
          setRankingSubmitStatus('idle');
          setRankingSubmitError(null);
          setRankingPanel({ mode: 'submit', timeMs, config });
        }
        // ── Ranking online: vitória no modo história → oferece o envio ──
        // Antes o campo de apelido só aparecia na vitória da série de
        // corrida; quem vencia no modo história via a tela de vitória mas
        // nunca o campo. O tempo da história entra como Melhor de 1, com
        // drone e com checkpoints (as regras da história). Não vale no
        // teste do editor (spawn no meio da fase geraria tempo falso).
        if (
          gs.gameMode === 'story' &&
          !editorTestModeRef.current &&
          gs.victoryTimer <= 0 &&
          !rankingShownForSeriesRef.current
        ) {
          rankingShownForSeriesRef.current = true;
          const config: RankingRaceConfig = STORY_RANKING_CONFIG;
          const timeMs = Math.round(gs.time);
          rankingPanelOpenRef.current = true;
          setRankingPending({ timeMs, config });
          setRankingSubmittedRank(null);
          setRankingSubmitStatus('idle');
          setRankingSubmitError(null);
          setRankingPanel({ mode: 'submit', timeMs, config });
        }
        // Horácio auto-corre apenas na vitória dele (ou na fuga da História).
        // Quando o rival vence, manter o jogador parado evita que a transição
        // pareça uma vitória do jogador e não altera seu estado físico.
        // Com o painel de resultado online aberto, o jogador também fica
        // parado: sem isso ele continuaria auto-correndo atrás do modal
        // (o x andando sem input, como no teste do W.O.) enquanto o
        // resultado está na tela.
        const shouldAutoRun =
          gs.victoryTimer > 200 &&
          !onlinePanelOpenRef.current &&
          (gs.gameMode !== 'race' || raceRoundWinnerRef.current === 'player');
        if (shouldAutoRun) {
          const RUN_VX_PPS = 240; // px/s
          gs.player.x += RUN_VX_PPS * (dt / 1000);
          gs.player.state = 'run';
          gs.player.facingRight = true;
          gs.player.animTimer = (gs.player.animTimer + dt) % 10000;
          gs.player.onGround = true;
          gs.player.y = GROUND_Y - PLAYER_H;
          // Câmera segue suavemente até o player sumir
          const targetCamX = gs.player.x - CANVAS_W * CAMERA_LEAD_X;
          gs.camera.x += (targetCamX - gs.camera.x) * 0.045;
        }
        // Com o painel do ranking aberto, espaço não reinicia a corrida.
        // O mesmo vale para o painel de resultado online.
        if (rankingPanelOpenRef.current || onlinePanelOpenRef.current) {
          spaceJustPressed.current = false;
          editorSpawnJustPressed.current = false;
        }
        // Entre rounds, somente o vencedor volta ao início do circuito.
        // O perdedor permanece no ponto onde estava, como se o vencedor tivesse
        // dado uma volta completa na fase. A série termina quando um corredor
        // alcança o número de vitórias escolhido.
        // (Só no solo: na série online o próximo round vem do servidor,
        // pelo fluxo de revanche — a transição solo aqui bagunçaria a sala.)
        if (gs.gameMode === 'race' && gs.victoryTimer <= 0 && !onlineSeriesRef.current) {
          const seriesOver =
            gs.racePlayerWins >= gs.raceRoundTarget ||
            gs.raceRivalWins >= gs.raceRoundTarget;
          if (!seriesOver) {
            const playerWins = gs.racePlayerWins;
            const rivalWins = gs.raceRivalWins;
            const roundTarget = gs.raceRoundTarget;
            const roundWinner = raceRoundWinnerRef.current;
            const roundLoserX = raceRoundLoserXRef.current;
            const savedTime = gs.time;
            if (roundWinner === 'rival') {
              // O rival começa a próxima volta do início, mas Horácio continua
              // exatamente onde estava: não resetar o estado do jogador, câmera,
              // drone ou objetos destruídos evita teletransporte e mudanças na
              // corrida em andamento.
              gs.time = savedTime;
              gs.raceRoundTarget = roundTarget;
              gs.racePlayerWins = playerWins;
              gs.raceRivalWins = rivalWins;
              gs.raceRoundNumber = playerWins + rivalWins + 1;
                racePlayerRef.current = createGhostPlayer(RACE_RIVAL_START_X, GROUND_Y - PLAYER_H);
              raceCheckpointXRef.current = 0;
              raceReplayArmedRef.current = false;
              raceTictacSnapDoneRef.current = false;
              raceRoundWinnerRef.current = null;
              raceRoundLoserXRef.current = gs.player.x;
              raceInterRoundTransitionRef.current = false;
               // A contagem regressiva acontece somente na largada da série.
               // As rodadas seguintes começam imediatamente.
               gs.gamePhase = 'playing';
               gs.raceCountdownTimer = 0;
              gs.victoryTimer = 0;
            } else {
              // Quando Horácio vence, mantém a regra existente: ele volta ao
              // começo e o rival permanece no ponto alcançado.
              resetGame('race', true);
              const next = gsRef.current;
              if (!next) {
                spaceJustPressed.current = false;
                editorSpawnJustPressed.current = false;
                return;
              }
              next.time = savedTime;
              next.raceRoundTarget = roundTarget;
              next.racePlayerWins = playerWins;
              next.raceRivalWins = rivalWins;
              next.raceRoundNumber = playerWins + rivalWins + 1;
              next.player.x = 80;
              next.player.y = GROUND_Y - PLAYER_H;
              next.player.vx = 0;
              next.player.vy = 0;
              next.player.state = 'idle';
              if (racePlayerRef.current) {
                racePlayerRef.current.x = Math.max(80, roundLoserX);
                racePlayerRef.current.y = GROUND_Y - PLAYER_H;
                racePlayerRef.current.vx = 0;
                racePlayerRef.current.vy = 0;
                racePlayerRef.current.state = 'idle';
                racePlayerRef.current.onGround = true;
              }
              next.camera.x = 0;
               // Não repetir 3, 2, 1, GO entre rounds da mesma corrida.
               next.gamePhase = 'playing';
               next.raceCountdownTimer = 0;
            }
          } else if ((spaceJustPressed.current || enterJustPressed.current) && !onlinePanelOpenRef.current) {
            if (victoryFocusRef.current === 1) {
              stopBeat();
              stopDogAmbient();
              resetToMenu();
            } else {
              resetGame('race');
            }
            spaceJustPressed.current = false;
            enterJustPressed.current = false;
          }
        } else if (gs.victoryTimer <= 0 && (spaceJustPressed.current || enterJustPressed.current) && !onlinePanelOpenRef.current) {
          if (victoryFocusRef.current === 1) {
            stopBeat();
            stopDogAmbient();
            resetToMenu();
          } else {
            resetGame(gs.gameMode);
          }
          spaceJustPressed.current = false;
          enterJustPressed.current = false;
        }
        if (pauseUpJustPressed.current || pauseDownJustPressed.current) {
          victoryFocusRef.current = victoryFocusRef.current === 0 ? 1 : 0;
          pauseUpJustPressed.current = false;
          pauseDownJustPressed.current = false;
        }
        spaceJustPressed.current = false;
        editorSpawnJustPressed.current = false;
      }

      };

      accumulator += frameDt;
      let steps = 0;
      while (accumulator >= STEP_MS && steps < 5) {
        stepUpdate(STEP_MS);
        accumulator -= STEP_MS;
        steps++;
      }
      // Atraso grande (aba oculta, engasgo): descarta o backlog em vez de
      // disparar dezenas de passos para "recuperar" — o jogo pausa, como
      // fazia com o teto de dt antigo.
      if (accumulator >= STEP_MS) accumulator = 0;

      const gs = gsRef.current!;
      if (!gs) { animRef.current = requestAnimationFrame(loop); return; }
      const _inMenu = gs.gamePhase === 'menu';
      if (_inMenu !== inMenuRef.current) {
        inMenuRef.current = _inMenu;
        setInMenu(_inMenu);
      }
      if (gs.gamePhase !== phaseUiRef.current) {
        phaseUiRef.current = gs.gamePhase;
        setPhaseUi(gs.gamePhase);
      }
      if (storyMenuWasOpenRef.current && !storyMenuOpenRef.current) pauseBastidores();
      storyMenuWasOpenRef.current = storyMenuOpenRef.current;
      const _submenu = raceMenuOpenRef.current || storyMenuOpenRef.current || showOptionsRef.current || onlinePanelOpenRef.current;
      if (_submenu !== submenuOpenRef.current) {
        submenuOpenRef.current = _submenu;
        setSubmenuOpen(_submenu);
      }

      // --- Render ---
      ctx.save();
      if (gs.screenShake > 0.3) {
        ctx.translate(
          (Math.random() - 0.5) * gs.screenShake,
          (Math.random() - 0.5) * gs.screenShake
        );
      }

      if (gs.gamePhase === 'fase2' && fase2Ref.current) {
        // ── Render da Fase 2 — Sangue Frio ──────────────────────────────
        const f2 = fase2Ref.current;
        const synth = {
          ...gs,
          player: f2.player, drone: f2.drone, bullets: f2.bullets,
          particles: f2.particles, camera: f2.camera, platforms: f2.platforms,
          time: f2.time,
        };
        drawFase2(ctx, f2, {
          jayRunSheet: jayRunSheetImgRef.current,
          jayIdle: jayIdleImgRef.current,
          jayCrouch: jayCrouchImgRef.current,
          jayJumpSheet: jayJumpSheetImgRef.current,
          jayRollSheet: jayRollSheetImgRef.current,
          jayClimbSheet: jayClimbSheetImgRef.current,
          coverPneus: coverPneusImgRef.current,
          coverLixeira: coverLixeiraImgRef.current,
          coverCacamba: coverCacambaImgRef.current,
          guardWalkSheet: guardWalkSheetImgRef.current,
          manCoatSheet: manCoatSheetImgRef.current,
          guardDownSheet: guardDownSheetImgRef.current,
          jayActionSheet: jayActionSheetImgRef.current,
          guardKillSheet: guardKillSheetImgRef.current,
          jayShootSheet: jayShootSheetImgRef.current,
          jayThrowSheet: jayThrowSheetImgRef.current,
          standingTire: standingTireImgRef.current,
          drawPlatforms: (c) => drawPlatforms(c, f2.platforms, f2.camera.x, null, carroImgRef.current),
          drawPlayer: (c) => {
            drawPlayer(c, synth, spriteImgRef.current, runSheetImgRef.current, idleImgRef.current, rollSheetImgRef.current, jumpSheetImgRef.current, diveSheetImgRef.current, wallRunSheetImgRef.current, mortalSheetImgRef.current, subidaSheetImgRef.current, sideFlipSheetImgRef.current, ladderClimbImgRef.current, ladderDescendImgRef.current, kongVaultStartImgRef.current, kongVaultAirImgRef.current, poseDisplayOverridesRef.current);
          },
          drawDrone: (c) => drawDrone(c, synth,
            f2.scripted?.kind === 'beco' || f2.becoDroneWaiting
              ? { ...synth.player, x: 12840, y: 325 } // alvo = homem de jaleco
              : undefined,
            3), // fase 2: modelo branco/azul policial
          drawBullets: (c) => drawBullets(c, synth, true),
          drawParticles: (c) => drawParticles(c, synth),
        });
      } else if ((gs.gamePhase === 'fase3' || (gs.gamePhase === 'paused' && pausedFromRef.current === 'fase3')) && fase3Ref.current) {
        drawFase3(ctx, fase3Ref.current, {
          prataIdle: idleImgRef.current,
          prataAim: prataAimSheetImgRef.current,
          prataHit: prataHitSheetImgRef.current,
          prataRun: runSheetImgRef.current,
          jayIdle: jayIdleImgRef.current,
          jayCrouch: jayCrouchImgRef.current,
          jayRun: jayRunSheetImgRef.current,
          jayShoot: jayShootSheetImgRef.current,
          jayRunShoot: jayRunShootSheetImgRef.current,
          jayAimUp: jayAimUpImgRef.current,
          jayAimDiag: jayAimDiagImgRef.current,
          jayCrouchShoot: jayCrouchShootImgRef.current,
          jayJumpShoot: jayJumpShootImgRef.current,
          jayJumpUp: jayJumpUpImgRef.current,
          jayJumpDown: jayJumpDownImgRef.current,
          jayJump: jayJumpSheetImgRef.current,
          jayRoll: jayRollSheetImgRef.current,
          jayClimb: jayClimbSheetImgRef.current,
          jayThrow: jayThrowSheetImgRef.current,
          jayKnifeAim: jayKnifeAimImgRef.current,
          jayKnifeRun: jayKnifeRunImgRef.current,
          jayKnifeAimUp: jayKnifeAimUpImgRef.current,
          jayKnifeAimDiag: jayKnifeAimDiagImgRef.current,
          jayKnifeCrouch: jayKnifeCrouchImgRef.current,
          jayKnifeJump: jayKnifeJumpImgRef.current,
          jayKnifeJumpUp: jayKnifeJumpUpImgRef.current,
          jayKnifeJumpDown: jayKnifeJumpDownImgRef.current,
          jayKnifeClimb: jayKnifeClimbImgRef.current,
          jayReload: jayReloadSheetImgRef.current,
          jayReloadCrouch: jayReloadCrouchSheetImgRef.current,
          jayShotgun: jayShotgunSheetImgRef.current,
          jayShotgunCrouch: jayShotgunCrouchSheetImgRef.current,
          jayShotgunRun: jayShotgunRunSheetImgRef.current,
          jayShotgunAimUp: jayShotgunAimUpSheetImgRef.current,
          jayShotgunJump: jayShotgunJumpSheetImgRef.current,
          jayShotgunRoll: jayShotgunRollSheetImgRef.current,
          jayShotgunClimb: jayShotgunClimbSheetImgRef.current,
          jaySmg: jaySmgSheetImgRef.current,
          jaySmgCrouch: jaySmgCrouchSheetImgRef.current,
          jaySmgRun: jaySmgRunSheetImgRef.current,
          jaySmgAimUp: jaySmgAimUpSheetImgRef.current,
          jaySmgAimDiag: jaySmgAimDiagSheetImgRef.current,
          jaySmgJump: jaySmgJumpSheetImgRef.current,
          jaySmgRoll: jaySmgRollSheetImgRef.current,
          jaySmgClimb: jaySmgClimbSheetImgRef.current,
          palitoReload: palitoReloadSheetImgRef.current,
          palitoReloadProne: palitoReloadProneSheetImgRef.current,
          sniperInimigo: sniperInimigoSheetImgRef.current,
          jayClimbLadder: jayClimbLadderSheetImgRef.current,
          palitoClimbLadder: palitoClimbLadderSheetImgRef.current,
          palitoCrateClimb: palitoCrateClimbSheetImgRef.current,
          prataJump: jumpSheetImgRef.current,
          palitoIdle: palitoIdleImgRef.current,
          palitoRun: palitoRunSheetImgRef.current,
          palitoCrouch: palitoCrouchImgRef.current,
          palitoAim: palitoAimImgRef.current,
          palitoProne: palitoProneImgRef.current,
          palitoCrawl: palitoCrawlSheetImgRef.current,
          palitoDown: palitoDownImgRef.current,
          capanga1Idle: capanga1IdleImgRef.current,
          capangamIdle: capangamIdleImgRef.current,
          capangapIdle: capangapIdleImgRef.current,
          capanga1Run: capanga1RunSheetImgRef.current,
          capangamRun: capangamRunSheetImgRef.current,
          capangapRun: capangapRunSheetImgRef.current,
          capanga1Crouch: capanga1CrouchImgRef.current,
          capangamCrouch: capangamCrouchImgRef.current,
          capangapCrouch: capangapCrouchImgRef.current,
          capanga1Aim: capanga1AimImgRef.current,
          capangamAim: capangamAimImgRef.current,
          capangapAim: capangapAimImgRef.current,
          capanga1Down: capanga1DownImgRef.current,
          capanga1Jump: capanga1JumpSheetImgRef.current,
          capanga1Throw: capanga1ThrowSheetImgRef.current,
          capanga1Knife: capanga1KnifeSheetImgRef.current,
          capanga1AimDown: capanga1AimDownImgRef.current,
          capanga1JumpDown: capanga1JumpDownSheetImgRef.current,
          capangapJump: capangapJumpSheetImgRef.current,
          capangapThrow: capangapThrowSheetImgRef.current,
          capangapKnife: capangapKnifeSheetImgRef.current,
          capangapAimDown: capangapAimDownImgRef.current,
          capangapJumpDown: capangapJumpDownSheetImgRef.current,
          capangamJump: capangamJumpSheetImgRef.current,
          capangamThrow: capangamThrowSheetImgRef.current,
          capangamKnife: capangamKnifeSheetImgRef.current,
          capangamAimDown: capangamAimDownImgRef.current,
          capangamJumpDown: capangamJumpDownSheetImgRef.current,
          torreEstrutura: torreEstruturaImgRef.current,
          torreCaixa: torreCaixaImgRef.current,
          capangamDown: capangamDownImgRef.current,
          capangapDown: capangapDownImgRef.current,
          denteIdle: denteIdleImgRef.current,
          denteWalk: denteWalkSheetImgRef.current,
          denteCrouch: denteCrouchImgRef.current,
          denteAim: denteAimImgRef.current,
          denteDown: denteDownImgRef.current,
          denteWalkV2: denteWalkSheetV2ImgRef.current,
          pilarDente: pilarEscombroDenteImgRef.current,
          denteShoot: denteShootSheetImgRef.current,
          denteHit: denteHitSheetImgRef.current,
          denteFall: denteFallSheetImgRef.current,
          coverPneus: coverPneusImgRef.current,
          coverMureta: coverMuretaImgRef.current,
          coverMuretaLarga: coverMuretaLargaImgRef.current,
          coverBloco: coverBlocoImgRef.current,
          coverCaixa: coverCaixaImgRef.current,
          carroFase1: carroAbandonadoFase1ImgRef.current,
          pneuFase1: standingTireImgRef.current,
          pneuRolando: rollingTireImgRef.current,
        });
      } else if ((gs.gamePhase === 'fase4' || (gs.gamePhase === 'paused' && pausedFromRef.current === 'fase4')) && fase4cRef.current) {
        drawFase4c(ctx, fase4cRef.current);
      } else if ((gs.gamePhase === 'fase4' || (gs.gamePhase === 'paused' && pausedFromRef.current === 'fase4')) && fase4bRef.current) {
        drawFase4b(ctx, fase4bRef.current);
      } else if ((gs.gamePhase === 'fase4' || (gs.gamePhase === 'paused' && pausedFromRef.current === 'fase4')) && fase4Ref.current) {
        drawFase4(ctx, fase4Ref.current, {
          prataIdle: idleImgRef.current,
          jayIdle: jayIdleImgRef.current,
          prataRun: runSheetImgRef.current,
          jayRun: jayRunSheetImgRef.current,
          prataAim: prataAimSheetImgRef.current,
        });
      } else if (gs.gamePhase === 'training') {
        // ── Render da Sala de Treino ────────────────────────────────────────
        drawTrainingRoom(ctx, trainingPlatformsRef.current, gs.camera.x, gs.player.x, gs.camera.y, { dive: diveCompletedRef.current, sideFlip: sideFlipCompletedRef.current });
        // O personagem e os elementos móveis acompanham o eixo Y da câmera.
        ctx.save();
        ctx.translate(0, -gs.camera.y);
        // Horácio (usa gs.camera.x internamente)
        drawPlayer(ctx, gs, spriteImgRef.current, runSheetImgRef.current, idleImgRef.current, rollSheetImgRef.current, jumpSheetImgRef.current, diveSheetImgRef.current, wallRunSheetImgRef.current, mortalSheetImgRef.current, subidaSheetImgRef.current, sideFlipSheetImgRef.current, ladderClimbImgRef.current, ladderDescendImgRef.current, kongVaultStartImgRef.current, kongVaultAirImgRef.current, poseDisplayOverridesRef.current);
        // Flash verde corpo inteiro (dive roll / side flip corretos) — offscreen + source-atop
        if (playerFlashTimerRef.current > 0) {
          const _pfa = Math.min(0.55, (playerFlashTimerRef.current / 400) * 0.68);
          if (!playerFlashCanvasRef.current) {
            playerFlashCanvasRef.current = document.createElement('canvas');
            playerFlashCanvasRef.current.width = CANVAS_W;
            playerFlashCanvasRef.current.height = CANVAS_H;
          }
          const _fc = playerFlashCanvasRef.current;
          const _fctx = _fc.getContext('2d')!;
          _fctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
          _fctx.save();
          _fctx.translate(0, -gs.camera.y);
          drawPlayer(_fctx, gs, spriteImgRef.current, runSheetImgRef.current, idleImgRef.current, rollSheetImgRef.current, jumpSheetImgRef.current, diveSheetImgRef.current, wallRunSheetImgRef.current, mortalSheetImgRef.current, subidaSheetImgRef.current, sideFlipSheetImgRef.current, ladderClimbImgRef.current, ladderDescendImgRef.current, kongVaultStartImgRef.current, kongVaultAirImgRef.current, poseDisplayOverridesRef.current);
          _fctx.globalCompositeOperation = 'source-atop';
          _fctx.fillStyle = `rgba(60,255,100,${_pfa.toFixed(2)})`;
          // fillRect em coordenadas do espaço transformado para cobrir a tela toda
          // independente do camera.y (que fica negativo quando câmera sobe no tic-tac)
          _fctx.fillRect(0, gs.camera.y, CANVAS_W, CANVAS_H);
          _fctx.restore();
          // ctx está com translate(0, -camera.y) ativo; compensamos para desenhar em coordenadas de tela
          ctx.save();
          ctx.translate(0, gs.camera.y);
          ctx.drawImage(_fc, 0, 0);
          ctx.restore();
        }
        // Drone visível ao se aproximar da zona (já parado no ar aguardando)
        if (gs.player.x > 4800) {
          drawDrone(ctx, gs);
        }
        // Balas aparecem junto com o drone
        if (gs.player.x > 4800) {
          drawBullets(ctx, gs);
        }
        drawParticles(ctx, gs);
        ctx.restore();
        // HUD mínimo
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(140,130,175,0.75)';
        ctx.fillText('ESC — VOLTAR AO MENU', 8, CANVAS_H - 8);
        ctx.fillStyle = 'rgba(100,90,140,0.55)';
        ctx.font = '9px monospace';
        ctx.fillText('SALA DE TREINO', 8, 14);
      } else {
        drawSky(ctx);
        ctx.save();
        ctx.translate(0, -gs.camera.y);
      drawBuildings(ctx, buildingsRef.current, gs.camera.x);
      drawAlleyDetails(ctx, gs.camera.x, gs.time);
      drawStartingBackWall(ctx, gs.camera.x);
      drawShantyVillage(ctx, gs.camera.x);
      drawGround(ctx, gs.camera.x, gs.platforms);
      drawRiver(ctx, gs.camera.x);
      // Pré-filtra plataformas visíveis no viewport para todos os loops de render abaixo
      const _rCamX = gs.camera.x;
      const _rMargin = 80;
      const _rVisPlats = spatialGridRef.current
        ? queryGrid(spatialGridRef.current, _rCamX - _rMargin, _rCamX + CANVAS_W + _rMargin)
        : gs.platforms;
      // World-space rendering (offset by camera)
      ctx.save();
      ctx.translate(-_rCamX, 0);
      // Visible world-space X range (used to clamp inner loops to screen)
      const _visWX0 = _rCamX;
      const _visWX1 = _rCamX + CANVAS_W;
      // Draw all ground segments with decoration
      for (const plat of _rVisPlats) {
        if (plat.type === 'ground') {
          // Concrete body
          ctx.fillStyle = COLORS.ground;
          ctx.fillRect(plat.x, plat.y, plat.w, 90);
          // Government red edge stripe
          ctx.fillStyle = COLORS.groundEdge;
          ctx.fillRect(plat.x, plat.y, plat.w, 4);
          // Sharp void edges — only create gradient if the edge is actually on screen
          const edgeW = 4;
          if (plat.x >= _visWX0 - edgeW && plat.x <= _visWX1) {
            const edgeGradL = ctx.createLinearGradient(plat.x, 0, plat.x + edgeW, 0);
            edgeGradL.addColorStop(0, 'rgba(0,0,0,0.9)');
            edgeGradL.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = edgeGradL;
            ctx.fillRect(plat.x, plat.y, edgeW, 90);
          }
          const rightEdgeX = plat.x + plat.w - edgeW;
          if (rightEdgeX >= _visWX0 && rightEdgeX <= _visWX1 + edgeW) {
            const edgeGradR = ctx.createLinearGradient(rightEdgeX, 0, rightEdgeX + edgeW, 0);
            edgeGradR.addColorStop(0, 'rgba(0,0,0,0)');
            edgeGradR.addColorStop(1, 'rgba(0,0,0,0.9)');
            ctx.fillStyle = edgeGradR;
            ctx.fillRect(rightEdgeX, plat.y, edgeW, 90);
          }
          // Cracks in concrete — skip to first visible crack, stop at last visible
          ctx.strokeStyle = COLORS.crackLine;
          ctx.lineWidth = 1;
          const crackStep = 60;
          const crackMin = plat.x + 15;
          const crackMax = plat.x + plat.w - 15;
          const crackStart = crackMin + Math.max(0, Math.floor((_visWX0 - crackMin) / crackStep) - 1) * crackStep;
          for (let cx2 = crackStart; cx2 < crackMax && cx2 < _visWX1 + crackStep; cx2 += crackStep) {
            ctx.beginPath();
            ctx.moveTo(cx2, plat.y + 5);
            ctx.lineTo(cx2 + 15, plat.y + 14);
            ctx.stroke();
          }
          // Puddles — skip to first visible puddle, stop at last visible, cache gradients
          const pStep = 140;
          const puddleStart = plat.x + Math.max(0, Math.floor((_visWX0 - plat.x) / pStep) - 1) * pStep;
          for (let px = puddleStart; px < plat.x + plat.w && px < _visWX1 + pStep; px += pStep) {
            const worldX = Math.floor(px / pStep);
            const h = ((worldX * 2654435761) >>> 0) % 100;
            if (h > 38) continue;
            const pw = 18 + (h % 3) * 14;
            if (px + pw / 2 > plat.x + plat.w - 12) continue;
            // Cache gradient keyed by world position (never changes for same px/y)
            const cacheKey = px * 10000 + plat.y;
            let pGrad = _puddleGradCache.get(cacheKey);
            if (!pGrad) {
              pGrad = ctx.createLinearGradient(px, plat.y + 2, px, plat.y + 10);
              pGrad.addColorStop(0, 'rgba(190,35,10,0.28)');
              pGrad.addColorStop(1, 'rgba(80,15,5,0.12)');
              _puddleGradCache.set(cacheKey, pGrad);
            }
            ctx.fillStyle = pGrad;
            ctx.beginPath();
            ctx.ellipse(px, plat.y + 6, pw / 2, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();

      // Potholes desenhados APÓS o chão para aparecer sobre ele
      drawPotholes(ctx, _rVisPlats, _rCamX);

      drawStreetBuildings(ctx, gs.platforms, _rCamX);
      drawStaircaseBuildingWall(ctx, _rCamX);
      drawHouseAfterStaircase(ctx, _rCamX);
      drawHouseAfterStaircase(ctx, _rCamX, 32500);
      drawHouseAfterStaircase(ctx, _rCamX, 33297);
      drawHouseAfterStaircase(ctx, _rCamX, 34274, -153);
      drawHouseAfterStaircase(ctx, _rCamX, 35500);
      {
        const _bwallPlat = gs.platforms.find(pp => pp.type === 'wall' && pp.x > 35000 && pp.x < 38000);
        if (_bwallPlat) {
          drawBlockingWall(ctx, _rCamX, _bwallPlat.x, _bwallPlat.y, _bwallPlat.w, _bwallPlat.h);
        }
      }
      drawStaircase(ctx, _rCamX, _rVisPlats);
      drawJunkyardBackdrop(ctx, gs.camera.x);
      drawFireEscapeBuilding(ctx, gs.camera.x, false, gs.platforms);
      // ── Drag-ghost: temporariamente move originais de volta pra exibição ──
      const _activeDrag = editorDragRef.current;
      const _isDragGhost = gs.gamePhase === 'editor' && _activeDrag?.mode === 'move' && _activeDrag.hasMoved;
      if (!_isDragGhost) {
        editorSnapAxesRef.current.worldX = null;
        editorSnapAxesRef.current.worldY = null;
        editorSnapStateRef.current.x = false;
        editorSnapStateRef.current.y = false;
      }
      const _ghostEntries: { idx: number; ghostX: number; ghostY: number }[] = [];
      if (_isDragGhost) {
        const _selIdx = editorSelectedIdxRef.current;
        if (_selIdx >= 0 && _selIdx < gs.platforms.length) {
          _ghostEntries.push({ idx: _selIdx, ghostX: gs.platforms[_selIdx].x, ghostY: gs.platforms[_selIdx].y });
          gs.platforms[_selIdx].x = _activeDrag.origX;
          gs.platforms[_selIdx].y = _activeDrag.origY;
        }
        for (const _entry of _activeDrag.origGroupPositions) {
          const _gp = gs.platforms[_entry.idx];
          if (_gp) {
            _ghostEntries.push({ idx: _entry.idx, ghostX: _gp.x, ghostY: _gp.y });
            _gp.x = _entry.origX;
            _gp.y = _entry.origY;
          }
        }
      }

      // Filtra plataformas destruídas antes de enviar ao renderizador
      const _destroyedRenderSet: Set<Platform> = gs.destroyedBoxIndices.length > 0 || gs.destroyedTireIndices.length > 0
        ? new Set([
            ...gs.destroyedBoxIndices.map(i => gs.platforms[i]),
            ...gs.destroyedTireIndices.map(i => gs.platforms[i]),
          ].filter(Boolean) as Platform[])
        : new Set();
      const _renderPlats = _destroyedRenderSet.size > 0
        ? _rVisPlats.filter(p => !_destroyedRenderSet.has(p))
        : _rVisPlats;
      drawPlatforms(ctx, _renderPlats, _rCamX, null, carroImgRef.current, [], customSpriteImagesRef.current, [], gs.gamePhase === 'editor');

      // ── Restaura posições e desenha ghost transparente ──
      if (_isDragGhost && _ghostEntries.length > 0) {
        for (const _e of _ghostEntries) {
          gs.platforms[_e.idx].x = _e.ghostX;
          gs.platforms[_e.idx].y = _e.ghostY;
        }
        const _ghostPlats = _ghostEntries.map(_e => gs.platforms[_e.idx]).filter(Boolean) as Platform[];
        const _isSnapped = editorSnapAxesRef.current.worldX !== null || editorSnapAxesRef.current.worldY !== null;
        ctx.save();
        ctx.globalAlpha = _isSnapped ? 0.82 : 0.42;
        drawPlatforms(ctx, _ghostPlats, gs.camera.x, null, carroImgRef.current, [], customSpriteImagesRef.current, []);
        ctx.restore();
        ctx.save();
        ctx.setLineDash(_isSnapped ? [] : [5, 4]);
        ctx.strokeStyle = _isSnapped ? 'rgba(0, 230, 255, 1)' : 'rgba(255, 220, 60, 0.9)';
        ctx.lineWidth = _isSnapped ? 3 : 2;
        for (const _e of _ghostEntries) {
          const _gp = gs.platforms[_e.idx];
          if (_gp) ctx.strokeRect(_e.ghostX - gs.camera.x, _gp.y, _gp.w, _gp.h);
        }
        ctx.setLineDash([]);

        // Linhas-guia de snap magnético
        const _snapAxes = editorSnapAxesRef.current;
        if (_snapAxes.worldX !== null) {
          const _sx = Math.round(_snapAxes.worldX - gs.camera.x) + 0.5;
          ctx.save();
          ctx.strokeStyle = 'rgba(0, 230, 255, 1)';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 5]);
          ctx.beginPath();
          ctx.moveTo(_sx, 0);
          ctx.lineTo(_sx, CANVAS_H);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = 'bold 9px monospace';
          ctx.fillStyle = 'rgba(0,230,255,1)';
          ctx.textAlign = 'left';
          ctx.fillText('◀ SNAP X ▶', _sx + 4, 18);
          ctx.restore();
        }
        if (_snapAxes.worldY !== null) {
          const _sy = Math.round(_snapAxes.worldY - gs.camera.y) + 0.5;
          ctx.save();
          ctx.strokeStyle = 'rgba(0, 230, 255, 1)';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 5]);
          ctx.beginPath();
          ctx.moveTo(0, _sy);
          ctx.lineTo(CANVAS_W, _sy);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = 'bold 9px monospace';
          ctx.fillStyle = 'rgba(0,230,255,1)';
          ctx.textAlign = 'left';
          ctx.fillText('▲ SNAP Y ▼', 4, _sy - 4);
          ctx.restore();
        }

        // Dica flutuante "CLIQUE DIREITO = DUPLICAR" acima do ghost
        if (_ghostEntries.length > 0) {
          const _firstGp = gs.platforms[_ghostEntries[0].idx];
          if (_firstGp) {
            const _tipX = _ghostEntries[0].ghostX - gs.camera.x + _firstGp.w / 2;
            const _tipY = _ghostEntries[0].ghostY - 14;
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = 'rgba(255,220,60,0.95)';
            ctx.fillText('CLIQUE DIREITO = DUPLICAR', _tipX, _tipY);
          }
        }
        ctx.restore();
      }
      drawFlyingTires(ctx, gs.flyingTires, gs.camera.x, rollingTireImgRef.current);
      drawParticles(ctx, gs);
      drawDogs(ctx, gs.dogs, gs.camera.x, dogSheetImgRef.current, dogIdleImgRef.current);
      drawBystanders(ctx, gs.bystanders, gs.camera.x, bystander1ImgRef.current, bystander2ImgRef.current, bystander3ImgRef.current, bystander4ImgRef.current, npcHitImgRef.current);
      // ── Ghost Horácio IA (trilha + marcadores de morte + sprite) ────────────

      if (ghostEnabledRef.current) {
        const _camX = gs.camera.x;

        // Trilha de rastro: pontos coloridos do mais antigo (transparente) ao mais recente
        const _trail = ghostTrailRef.current;
        if (_trail.length > 1) {
          const _tLen = _trail.length;
          for (let _ti = 0; _ti < _tLen; _ti++) {
            const _pt = _trail[_ti];
            const _ratio = _ti / (_tLen - 1); // 0 = mais antigo, 1 = mais recente
            const _sx = _pt.x - _camX;
            const _sy = _pt.y;
            const _alpha = 0.12 + _ratio * 0.55;
            const _r = 1.5 + _ratio * 2.5;
            // Cor: azul-ciano → verde-ciano conforme fica mais recente
            const _g = Math.round(180 + _ratio * 75);
            ctx.save();
            ctx.globalAlpha = _alpha;
            ctx.fillStyle = `rgb(60,${_g},220)`;
            ctx.beginPath();
            ctx.arc(_sx, _sy, _r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        // Marcadores de morte: X vermelho em cada local onde o ghost caiu
        const _deaths = ghostDeathMarkersRef.current;
        for (const _d of _deaths) {
          const _sx = _d.x - _camX;
          const _sy = _d.y;
          const _s = 9;
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 60, 60, 0.92)';
          ctx.lineWidth = 2.5;
          ctx.shadowColor = 'rgba(255,0,0,0.6)';
          ctx.shadowBlur = 5;
          ctx.beginPath();
          ctx.moveTo(_sx - _s, _sy - _s); ctx.lineTo(_sx + _s, _sy + _s);
          ctx.moveTo(_sx + _s, _sy - _s); ctx.lineTo(_sx - _s, _sy + _s);
          ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.font = 'bold 8px monospace';
          ctx.fillStyle = 'rgba(255,80,80,0.9)';
          ctx.textAlign = 'center';
          ctx.fillText('CAIU', _sx, _sy + _s + 9);
          ctx.restore();
        }

        // Sprite do ghost com transparência (ou indicador de borda se fora da tela)
        if (ghostPlayerRef.current) {
          const _g = ghostPlayerRef.current;
          const _gsx = _g.x - _camX; // posição X na tela
          const _onScreen = _gsx > -_g.w - 20 && _gsx < CANVAS_W + 20;
          if (_onScreen) {
            const _ghostGs = { ...gs, player: _g } as GameState;
            ctx.save();
            ctx.globalAlpha = 0.42;
            drawPlayer(ctx, _ghostGs, spriteImgRef.current, runSheetImgRef.current, idleImgRef.current, rollSheetImgRef.current, jumpSheetImgRef.current, diveSheetImgRef.current, wallRunSheetImgRef.current, mortalSheetImgRef.current, subidaSheetImgRef.current, sideFlipSheetImgRef.current, ladderClimbImgRef.current, ladderDescendImgRef.current, kongVaultStartImgRef.current, kongVaultAirImgRef.current, poseDisplayOverridesRef.current);
            ctx.restore();
          } else {
            // Ghost fora da tela — seta na borda indicando direção e distância
            const _toRight = _gsx >= CANVAS_W + 20;
            const _dist = Math.round(Math.abs(_g.x - (gs.player.x)));
            const _edgeX = _toRight ? CANVAS_W - 14 : 14;
            const _edgeY = Math.max(28, Math.min(CANVAS_H - 28, _g.y));
            const _arrowDir = _toRight ? 1 : -1;
            ctx.save();
            ctx.globalAlpha = 0.75;
            // Triângulo apontando para o ghost
            ctx.fillStyle = 'rgba(60,200,220,0.9)';
            ctx.beginPath();
            ctx.moveTo(_edgeX + _arrowDir * 10, _edgeY);
            ctx.lineTo(_edgeX - _arrowDir * 6, _edgeY - 7);
            ctx.lineTo(_edgeX - _arrowDir * 6, _edgeY + 7);
            ctx.closePath();
            ctx.fill();
            // Distância em metros/px
            ctx.font = 'bold 9px monospace';
            ctx.fillStyle = 'rgba(180,240,255,0.9)';
            ctx.textAlign = _toRight ? 'right' : 'left';
            ctx.fillText(`${_dist}px`, _toRight ? _edgeX - 14 : _edgeX + 14, _edgeY + 4);
            ctx.restore();
          }
        }
      }
      const _drawHoracio = () => drawPlayer(ctx, gs, spriteImgRef.current, runSheetImgRef.current, idleImgRef.current, rollSheetImgRef.current, jumpSheetImgRef.current, diveSheetImgRef.current, wallRunSheetImgRef.current, mortalSheetImgRef.current, subidaSheetImgRef.current, sideFlipSheetImgRef.current, ladderClimbImgRef.current, ladderDescendImgRef.current, kongVaultStartImgRef.current, kongVaultAirImgRef.current, poseDisplayOverridesRef.current);
      if (gs.gamePhase !== 'editor') {
        lastPlayerGeomRef.current = _drawHoracio();
      }

      // ── Rival da Corrida ─────────────────────────────────────────────────
      // Técnica de 2 passes: 1º roupa com hue-rotate, 2º cabeça sem filtro
      // para restaurar a cor de pele natural.
      if (gs.gameMode === 'race' && racePlayerRef.current) {
        const _rival = racePlayerRef.current as Player;
        // ONLINE: o rival é desenhado uma passada à frente da posição
        // real dele (ver ONLINE_RIVAL_DRAW_OFFSET_X) — senão, na
        // largada, os dois nascem no mesmo x e o rival fica escondido
        // atrás do jogador local. A seta de distância e a lógica do
        // drone usam a posição real, sem o deslocamento.
        // Posição exata, sem deslocamento visual: os dois aparecem
        // exatamente onde estão, nas duas telas.
        const _rivalDraw = _rival;
        const _rsx = _rivalDraw.x - gs.camera.x;
        if (_rsx > -_rivalDraw.w - 20 && _rsx < CANVAS_W + 20) {
          const _rivalGs = { ...gs, player: _rivalDraw } as GameState;
          // Roupa azul-violeta, pele normal: sprites recoloridos pixel
          // a pixel (cache). Sem filtro — o piscar do dano fica
          // vermelho como o do Horácio local.
          const _t = (im: HTMLImageElement | null) =>
            getGuestTintedImage(im) as HTMLImageElement | null;
          drawPlayer(ctx, _rivalGs,
            _t(spriteImgRef.current), _t(runSheetImgRef.current), _t(idleImgRef.current),
            _t(rollSheetImgRef.current), _t(jumpSheetImgRef.current), _t(diveSheetImgRef.current),
            _t(wallRunSheetImgRef.current), _t(mortalSheetImgRef.current), _t(subidaSheetImgRef.current),
            _t(sideFlipSheetImgRef.current), _t(ladderClimbImgRef.current), _t(ladderDescendImgRef.current),
            _t(kongVaultStartImgRef.current), _t(kongVaultAirImgRef.current),
            poseDisplayOverridesRef.current);
        } else {
          // Rival fora da tela — seta laranja indicando direção e distância
          const _toRight = _rsx >= CANVAS_W + 20;
          const _dist = Math.round(Math.abs(_rival.x - gs.player.x));
          const _edgeX = _toRight ? CANVAS_W - 14 : 14;
          const _edgeY = Math.max(28, Math.min(CANVAS_H - 50, _rival.y));
          const _arrowDir = _toRight ? 1 : -1;
          ctx.save();
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = 'rgba(255,110,30,0.95)';
          ctx.beginPath();
          ctx.moveTo(_edgeX + _arrowDir * 10, _edgeY);
          ctx.lineTo(_edgeX - _arrowDir * 6, _edgeY - 7);
          ctx.lineTo(_edgeX - _arrowDir * 6, _edgeY + 7);
          ctx.closePath();
          ctx.fill();
          ctx.font = 'bold 9px monospace';
          ctx.fillStyle = 'rgba(255,200,80,0.95)';
          ctx.textAlign = _toRight ? 'right' : 'left';
          ctx.fillText(`RIVAL ${_dist}px`, _toRight ? _edgeX - 14 : _edgeX + 14, _edgeY + 4);
          ctx.restore();
        }
      }

      drawFireEscapeFloors(ctx, gs.camera.x, fireEscapeFloorImgRef.current, gs.platforms);
      drawTireHideouts(ctx, _renderPlats, _rCamX, standingTireImgRef.current, []);
      drawEndingBuilding(ctx, gs.camera.x);
      if (
        (gs.gameMode !== 'wall-test' || editorDroneEnabledRef.current) &&
        !(gs.gameMode === 'race' && !gs.raceDroneEnabled)
      ) {
        const _raceDroneRenderTarget =
          gs.gameMode === 'race' && racePlayerRef.current
            ? raceDroneTargetRef.current ??
              getRaceLeader(gs.player, racePlayerRef.current, raceDroneLeaderRef.current)
            : gs.player;
        drawDrone(ctx, gs, _raceDroneRenderTarget, droneSkinRef.current);
        drawBullets(ctx, gs);
      }
      // ── No modo editor, o Horácio é redesenhado por último para ficar sempre
      //    na frente de qualquer objeto (carros, plataformas, etc.), garantindo
      //    que o clique e as alças de edição de pose sempre funcionem visualmente.
      if (gs.gamePhase === 'editor') {
        lastPlayerGeomRef.current = _drawHoracio();
        const _geom = lastPlayerGeomRef.current;
        const _selKey = editorAttachedSpriteSelectedRef.current;
        if (_geom && _selKey && _geom.poseKey === _selKey) {
          drawPlayerPoseEditorHandles(ctx, _geom, poseDisplayOverridesRef.current[_selKey], true);
        }
      }
      ctx.restore();
      } // end else (playing / editor render)

      ctx.restore(); // end shake

      // ── HUD de gravação / replay — espaço de tela limpo (sem transformação de câmera) ──
      // IMPORTANTE: mantido aqui, fora do ctx.translate(0,-camera.y), para que o texto
      // apareça corretamente mesmo quando a câmera rola para cima (ex: escadaria).
      if (gs.gamePhase === 'playing') {
        ctx.save();
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'right';
        const _hasRec = ghostReplayFramesRef.current && ghostReplayFramesRef.current.length > 0;
        if (isRecordingRef.current) {
          // Piscante vermelho
          const _blink = Math.floor(performance.now() / 400) % 2 === 0;
          ctx.fillStyle = _blink ? 'rgba(255,60,60,1)' : 'rgba(255,60,60,0.3)';
          ctx.fillText('⏺ GRAVANDO  [R] para parar', CANVAS_W - 8, CANVAS_H - 8);
          ctx.fillStyle = 'rgba(255,180,180,0.7)';
          ctx.fillText(`${playerRecordingBufferRef.current.length} frames`, CANVAS_W - 8, CANVAS_H - 21);
        } else {
          ctx.fillStyle = 'rgba(200,200,200,0.55)';
          const _ghostHint = (gs.gameMode === 'wall-test' || editorRealStoryModeRef.current)
            ? `  [G] ghost${_hasRec ? ' (replay)' : ''}` : '';
          ctx.fillText(`[R] ${_hasRec ? 'nova gravação' : 'gravar movimento'}${_ghostHint}`, CANVAS_W - 8, CANVAS_H - 8);
          if (_hasRec) {
            ctx.fillStyle = 'rgba(80,220,120,0.75)';
            ctx.fillText(`✓ ${ghostReplayFramesRef.current!.length} frames gravados`, CANVAS_W - 8, CANVAS_H - 21);
          }
        }
        ctx.restore();
      }

      if (gs.gamePhase !== 'training' && gs.gamePhase !== 'fase2' && gs.gamePhase !== 'fase3' && gs.gamePhase !== 'fase4' && !(gs.gamePhase === 'paused' && (pausedFromRef.current === 'fase3' || pausedFromRef.current === 'fase4'))) {
        const _me = (() => { try { return localStorage.getItem('pursuit_player_name') || 'Você'; } catch { return 'Você'; } })();
        const _opp = onlineOpponentNicknameRef.current ?? 'Rival';
        const _creator = (onlineSlotRef.current ?? 1) === 1 ? _me : _opp;
        drawHUD(ctx, gs, onlineActiveRef.current ? { creator: _creator, me: _me, opponent: _opp } : null);
      }
      if (showControls.current && gs.gamePhase === 'playing') drawControls(ctx);

      // Contagem regressiva da corrida — fica em coordenadas da tela para
      // permanecer centralizada mesmo quando a câmera acompanha o jogador.
      if (gs.gamePhase === 'race-countdown') {
        const countdown = gs.raceCountdownTimer;
        const label = countdown > 2500
          ? '3'
          : countdown > 1500
            ? '2'
            : countdown > 500
              ? '1'
              : 'GO!';
        const isGo = label === 'GO!';
        const centerX = CANVAS_W / 2;
        const centerY = CANVAS_H / 2;
        ctx.save();
        ctx.fillStyle = isGo ? 'rgba(40, 160, 105, 0.78)' : 'rgba(12, 18, 38, 0.78)';
        ctx.fillRect(centerX - 150, centerY - 105, 300, 210);
        ctx.strokeStyle = isGo ? 'rgba(125, 255, 185, 0.95)' : 'rgba(50, 210, 255, 0.95)';
        ctx.lineWidth = 3;
        ctx.strokeRect(centerX - 150, centerY - 105, 300, 210);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `900 ${isGo ? 84 : 112}px monospace`;
        ctx.shadowColor = isGo ? 'rgba(110, 255, 180, 0.8)' : 'rgba(30, 220, 255, 0.8)';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#f4ffff';
        ctx.fillText(label, centerX, centerY - 4);
        ctx.shadowBlur = 0;
        ctx.font = 'bold 13px monospace';
        ctx.fillStyle = 'rgba(225, 240, 255, 0.86)';
        ctx.fillText(isGo ? 'CORRA!' : 'PREPARE-SE', centerX, centerY + 72);
        ctx.restore();
      }

      // Barra de modo teste do editor
      if (gs.gamePhase === 'playing' && editorTestModeRef.current) {
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(0, CANVAS_H - 16, CANVAS_W, 16);
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        if (editorRealStoryModeRef.current) {
          ctx.fillStyle = 'rgba(80,160,255,0.95)';
          ctx.fillText('◆ JOGO REAL — drone ativo, CPs reais  |  CTRL: VOLTAR AO EDITOR ◆', CANVAS_W / 2, CANVAS_H - 4);
        } else {
          ctx.fillStyle = 'rgba(80,230,140,0.9)';
          ctx.fillText('◆ MODO TESTE DO EDITOR  |  CTRL: VOLTAR AO EDITOR ◆', CANVAS_W / 2, CANVAS_H - 4);
        }
      }

      if (gs.gamePhase === 'menu') {
        drawMenuScreen(
          ctx,
          menuFocusRef.current,
          raceMenuOpenRef.current,
          raceFocusRef.current,
          raceDroneEnabledRef.current,
          raceCheckpointsEnabledRef.current,
          raceRoundTargetRef.current,
          storyMenuOpenRef.current,
          storyFocusRef.current,
          storyFocusColRef.current,
          bastidoresUiRef.current,
        );
        if (showOptionsRef.current) drawOptionsScreen(
          ctx,
          optionsViewRef.current === 'drones' ? pendingDroneSkinRef.current : droneSkinRef.current,
          optionsViewRef.current,
          pendingPhaseMusicRef.current === 'pixel' ? 'PIXEL PURSUIT' : 'AGGRESSOR',
          pendingMenuMusicRef.current === 'intro' ? 'INTROPORTGAME' : 'NEWINTRO',
          optionsFocusRef.current,
          previewPlayingRef.current,
          musicFocusRowRef.current,
          characterVoicesRef.current
            ? 'VOZES DOS PERSONAGENS: LIGADO'
            : 'VOZES DOS PERSONAGENS: DESLIGADO',
        );
      }
      if (gs.gamePhase === 'editor') {
        {
          // Computa categoria SFX do objeto selecionado para o slider
          let _sfxCat: { vol: number; label: string } | null = null;
          const _sIdx = editorSelectedIdxRef.current;
          const _sPl = _sIdx >= 0 ? platformsRef.current[_sIdx] : null;
          if (_sPl?.type === 'box') {
            _sfxCat = { vol: sfxCategoryVolumesRef.current['box'] ?? 1, label: 'CAIXAS' };
          } else if (_sPl?.type === 'tire' || _sPl?.type === 'tireHideout') {
            _sfxCat = { vol: sfxCategoryVolumesRef.current['tire'] ?? 1, label: 'PNEUS' };
          } else if (_sPl?.type === 'obstacle') {
            _sfxCat = { vol: sfxCategoryVolumesRef.current['obstacle'] ?? 0.5, label: 'LATÃO' };
          } else if (
            _sPl?.type === 'car' ||
            (_sPl?.type === 'sprite' && _sPl?.customSpriteName === 'carro_abandonado_pixelart_1776652992846.webp')
          ) {
            _sfxCat = { vol: sfxCategoryVolumesRef.current['car'] ?? 1, label: 'CARRO' };
          } else if (editorAttachedSpriteSelectedRef.current !== null) {
            _sfxCat = { vol: horacioVolumeRef.current, label: 'HORÁCIO' };
          }
          drawEditorUI(ctx, platformsRef.current, editorCamXRef.current, editorCamYRef.current, editorHoveredIdxRef.current, editorSelectedIdxRef.current, editorMouseWorldRef.current, editorCopiedMsgRef.current, editorCheckpointIdxRef.current, getEditorCheckpoints(), editorCollisionModeRef.current, editorCollisionBoxIdxRef.current, editorSelectedIndicesRef.current, editorMarqueeRef.current, editorUndoStackRef.current.length > 0, editorRedoStackRef.current.length > 0, editorBaselineKeysRef.current, galleryServerNamesRef.current, galleryObjectTypesRef.current, editorSaveStatusRef.current, editorSaveStatusMessageRef.current, editorSaveStatusUntilRef.current, editorDirtyRef.current, musicVolumeRef.current, _sfxCat);
        }
        drawBystanderInfo(ctx, gs.bystanders, editorBystanderSelectedIdxRef.current, editorCamXRef.current, bystander1ImgRef.current, bystander2ImgRef.current, bystander3ImgRef.current, bystander4ImgRef.current);
      }
      if (gs.gamePhase === 'paused') drawPauseScreen(ctx, pauseSelection.current);
      if (gs.gamePhase === 'gameover') drawGameOverScreen(ctx, gs.player.distanceTraveled, gs.time);
      if (gs.gamePhase === 'victory') {
        const isInterRoundTransition =
          gs.gameMode === 'race' && raceInterRoundTransitionRef.current;
        // Fade in progressivo para o preto a partir de 1800ms restantes
        const FADE_START = 1800;
        const fadeAlpha = gs.victoryTimer < FADE_START ? Math.min(1, 1 - gs.victoryTimer / FADE_START) : 0;
        if (!isInterRoundTransition && fadeAlpha > 0) {
          ctx.save();
          ctx.globalAlpha = fadeAlpha;
          ctx.fillStyle = '#000';
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          ctx.restore();
        }
        if (!isInterRoundTransition && gs.victoryTimer <= 0) {
          const raceWasLost =
            gs.gameMode === 'race' &&
            gs.raceRivalWins >= gs.raceRoundTarget;
          if (raceWasLost) {
            drawRaceDefeatScreen(ctx, gs.player.distanceTraveled, gs.time);
          } else {
            drawVictoryScreen(ctx, gs.player.distanceTraveled, gs.time, gs.gameMode === 'race', victoryFocusRef.current);
          }
        }
      }

      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('pointerup', onPointerRelease);
      window.removeEventListener('pointercancel', onPointerRelease);
      if (cvs) {
        cvs.removeEventListener('mousemove', onCanvasMouseMove);
        cvs.removeEventListener('mousemove', onCanvasMiddleMove);
        cvs.removeEventListener('mousedown', onCanvasMouseDown);
        cvs.removeEventListener('contextmenu', onContextMenu);
        cvs.removeEventListener('wheel', onCanvasWheel);
      }
      cancelAnimationFrame(animRef.current);
    };
  }, [makeInitialState, resetGame, resetToMenu]);

  const handleSpriteUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/png', 'image/webp'].includes(file.type)) {
      editorCopiedMsgRef.current = { text: 'USE PNG OU WEBP — FUNDO BRANCO REMOVIDO AUTO', until: Date.now() + 3000 };
      return;
    }

    editorCopiedMsgRef.current = { text: '⏳ SALVANDO SPRITE NO PROJETO...', until: Date.now() + 10000 };

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const img = new Image();
      img.onload = async () => {
        const processed = stripEditorSpriteBackground(img);
        const processedDataUrl = processed.src;

        const maxW = 180;
        const scale = Math.min(1, maxW / img.naturalWidth);
        const w = Math.max(12, Math.round(img.naturalWidth * scale));
        const h = Math.max(12, Math.round(img.naturalHeight * scale));

        // Tenta salvar permanentemente no servidor (public/sprites/)
        let spriteDataUrl = processedDataUrl;
        try {
          const resp = await fetch('/__editor/upload-sprite', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: file.name, dataUrl: processedDataUrl }),
          });
          if (resp.ok) {
            const { url } = await resp.json() as { url: string };
            spriteDataUrl = url; // URL permanente: /sprites/nome.webp
          }
        } catch {
          // Fallback silencioso: usa data URL local (não permanente)
        }

        const platform: Platform = {
          type: 'sprite',
          x: Math.round(editorMouseWorldRef.current.x - w / 2),
          y: Math.round(Math.min(editorMouseWorldRef.current.y - h / 2, GROUND_Y - h)),
          w,
          h,
          customSpriteName: file.name,
          customSpriteDataUrl: spriteDataUrl,
        };
        const snapshot = platformsRef.current.map(p => ({
          ...p,
          collisionBoxes: p.collisionBoxes ? p.collisionBoxes.map(b => ({
            ...b,
            slopeTop: b.slopeTop ? { ...b.slopeTop } : undefined,
          })) : undefined,
        })) as Platform[];
        editorUndoStackRef.current.push(snapshot);
        if (editorUndoStackRef.current.length > 50) editorUndoStackRef.current.shift();
        editorRedoStackRef.current = [];
        customSpriteImagesRef.current.set(file.name, processed);
        platformsRef.current = [...platformsRef.current, platform];
        saveSprites(platformsRef.current);
        if (gsRef.current) gsRef.current.platforms = platformsRef.current;
        const idx = platformsRef.current.length - 1;
        editorSelectedIdxRef.current = idx;
        editorSelectedIndicesRef.current = new Set([idx]);
        editorCollisionModeRef.current = false;
        editorCollisionBoxIdxRef.current = 0;

        const isPermanent = spriteDataUrl.startsWith('/sprites/');
        editorCopiedMsgRef.current = {
          text: isPermanent
            ? `✓ SPRITE SALVO PERMANENTEMENTE: ${file.name}`
            : `⚠ SPRITE LOCAL (reinicie para salvar): ${file.name}`,
          until: Date.now() + 4000,
        };
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const touchLandscape = isTouchDevice() && window.innerWidth > window.innerHeight;
  const cssW = Math.floor(canvasW * scale);
  const cssH = Math.floor(CANVAS_H * scale);
  // Hi-DPI: backing store no tamanho CSS × dpr (dpr limitado a 2 para não
  // estourar a memória). O navegador reduz suavemente para o tamanho CSS;
  // sem 'pixelated' aqui, para o texto não ficar serrilhado no downsample
  // — o pixel art continua nítido porque os drawImage usam smoothing off.
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const backingW = Math.max(1, Math.round(cssW * dpr));
  const backingH = Math.max(1, Math.round(cssH * dpr));

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        background: '#0a0909',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        gap: 0,
        paddingLeft: isTouchDevice() && window.innerWidth > window.innerHeight
          ? TOUCH_LEFT_W - TOUCH_RIGHT_W
          : 0,
        boxSizing: 'border-box',
      }}
    >
      {/* Canvas em alta resolução — o backing store é CSS × dpr e o loop
          mapeia as coordenadas lógicas com setTransform. O desenho continua
          em coordenadas lógicas, mas texto e formas rasterizam nítidos. */}
      <canvas
        ref={canvasRef}
        width={backingW}
        height={backingH}
        style={{
          display: 'block',
          touchAction: 'none',
          width: cssW,
          height: cssH,
          border: '1px solid rgba(80,50,40,0.5)',
          outline: 'none',
          boxShadow: '0 0 60px rgba(0,0,0,0.95), 0 0 20px rgba(120,20,10,0.25)',
          flexShrink: 0,
        }}
        onPointerDown={(e) => {
          const gs = gsRef.current;
          if (gs?.gamePhase !== 'fase3') return;
          const canvas = canvasRef.current;
          if (!canvas) return;
          const rect = canvas.getBoundingClientRect();
          fase3AimRef.current = {
            x: (e.clientX - rect.left) * (CANVAS_W / rect.width),
            y: (e.clientY - rect.top) * (CANVAS_H / rect.height),
          };
          // PC: apertar o mouse (ou caneta) ATIRA com o Palito, na
          // mira do cursor — alternativa ao C (Cris, 2026-12-21).
          // Botão esquerdo segurado = gatilho em nível, igual ao C;
          // soltar em qualquer lugar da janela solta (pointerup).
          // O clique que só traz a janela p/ frente não atira.
          // Celular: tocar/arrastar só mira (o ATIRAR atira);
          // joystick/botões são DOM por cima e não brigam com isto.
          if ((e.pointerType === 'mouse' || e.pointerType === 'pen') && e.button === 0) {
            if (fase3WindowBlurredRef.current) {
              fase3WindowBlurredRef.current = false;
            } else {
              fase3MouseHeldRef.current = true;
              // Com a JAY ativa, o clique joga a faca na mira do
              // cursor (Cris, 2026-12-22) — borda única, segurar não
              // repete. Com o Palito, o clique segue sendo o tiro dele.
              if (fase3Ref.current?.activeHero === 'jay'
                && fase3Ref.current?.act === 'tiroteio') {
                // clique separado do F: com a retícula escondida
                // (mouse parado) ele só revela a mira da faca
                knifeClickRef.current = true;
              }
            }
          }
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== 'touch' || e.buttons === 0) return;
          const gs = gsRef.current;
          if (gs?.gamePhase !== 'fase3') return;
          const canvas = canvasRef.current;
          if (!canvas) return;
          const rect = canvas.getBoundingClientRect();
          fase3AimRef.current = {
            x: (e.clientX - rect.left) * (CANVAS_W / rect.width),
            y: (e.clientY - rect.top) * (CANVAS_H / rect.height),
          };
        }}
        onClick={(e) => {
          // Depuração (copiar coordenadas do clique + tooltip): só em
          // desenvolvimento. No build publicado, qualquer clique no
          // menu mostrava o tooltip "x:… y:… ✓ copiado" por cima do jogo.
          if (!import.meta.env.DEV) return;
          const gs = gsRef.current;
          if (!gs) return;
          if (gs.gamePhase === 'editor') return;
          const canvas = canvasRef.current;
          if (!canvas) return;
          const rect = canvas.getBoundingClientRect();
          const scaleX = CANVAS_W / rect.width;
          const scaleY = CANVAS_H / rect.height;
          const cx = (e.clientX - rect.left) * scaleX;
          const cy = (e.clientY - rect.top) * scaleY;
          const wx = Math.round(cx + gs.camera.x);
          const wy = Math.round(cy + gs.camera.y);
          navigator.clipboard.writeText(`x:${wx}, y:${wy}`).catch(() => {});
          if (clickCoordsTimerRef.current) clearTimeout(clickCoordsTimerRef.current);
          setClickCoords({ clientX: e.clientX, clientY: e.clientY, wx, wy });
          clickCoordsTimerRef.current = setTimeout(() => setClickCoords(null), 4000);
        }}
      />
      {/* Idioma PT | EN — tela inicial, ao lado do som */}
      {inMenu && (
        <div style={{ position: 'absolute', top: 14, left: 76, zIndex: 210, display: 'flex', gap: 0, border: '1px solid rgba(200,160,75,0.8)', borderRadius: 8, overflow: 'hidden', fontFamily: 'monospace', fontWeight: 'bold', fontSize: 13 }}>
          {(['pt', 'en'] as const).map(l => (
            <button
              key={l}
              onClick={() => { setLang(l); setLangUi(l); }}
              style={{
                padding: '7px 12px', cursor: 'pointer', border: 'none',
                background: langUi === l ? 'rgba(200,160,75,0.9)' : 'rgba(10,14,30,0.85)',
                color: langUi === l ? '#14100a' : '#e8c87a',
              }}
            >{l.toUpperCase()}</button>
          ))}
        </div>
      )}
      {/* Botão de som — só o ícone, canto superior esquerdo, alinhado
          e simétrico ao RANKING (mesmo top e mesma altura) */}
      {inMenu && (
      <button
        aria-label={menuMutedUi ? t('Ativar som') : t('Desativar som')}
        onClick={() => {
          menuMutedRef.current = !menuMutedRef.current;
          setMenuMutedUi(menuMutedRef.current);
          try { localStorage.setItem('pursuit_menu_muted', menuMutedRef.current ? '1' : '0'); } catch (_) {}
          if (menuMutedRef.current) {
            stopBeat();
          } else {
            initAudio();
            setMusicType(menuMusicType());
            startBeat();
          }
        }}
        style={touchLandscape ? {
          position: 'fixed',
          top: 16,
          left: (TOUCH_LEFT_W - 40) / 2,
          zIndex: 210,
          width: 40,
          height: 32,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(0,0,0,0.65)',
          border: `1px solid ${menuMutedUi ? 'rgba(220,100,100,0.8)' : 'rgba(200,160,75,0.8)'}`,
          borderRadius: 4,
          cursor: 'pointer',
          padding: 0,
        } : {
          position: 'absolute',
          top: 12,
          left: 12,
          zIndex: 50,
          width: 46,
          height: 36,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(0,0,0,0.65)',
          border: `1px solid ${menuMutedUi ? 'rgba(220,100,100,0.8)' : 'rgba(200,160,75,0.8)'}`,
          borderRadius: 4,
          cursor: 'pointer',
          padding: 0,
        }}
      >
        <svg width={touchLandscape ? 18 : 22} height={touchLandscape ? 18 : 22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9H4z" fill={menuMutedUi ? '#e6786e' : '#e8c87a'} />
          {menuMutedUi ? (
            <path d="M16 9l6 6M22 9l-6 6" stroke="#e6786e" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <>
              <path d="M16.5 8.5a5 5 0 0 1 0 7" stroke="#e8c87a" strokeWidth="2" strokeLinecap="round" />
              <path d="M19 6a8.5 8.5 0 0 1 0 12" stroke="#e8c87a" strokeWidth="2" strokeLinecap="round" />
            </>
          )}
        </svg>
      </button>
      )}
      {/* Botão RANKING — canto superior direito, só na tela inicial */}
      {inMenu && (
      <button
        onClick={() => openRankingBoardForCurrentSettings()}
        style={touchLandscape ? {
          position: 'fixed',
          top: 16,
          right: (TOUCH_RIGHT_W - 40) / 2,
          zIndex: 210,
          width: 40,
          height: 32,
          background: 'rgba(0,0,0,0.65)',
          border: '1px solid rgba(200,160,75,0.8)',
          borderRadius: 4,
          color: '#e8c87a',
          fontSize: 16,
          padding: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
        } : {
          position: 'absolute',
          top: 12,
          right: 12,
          zIndex: 50,
          background: 'rgba(0,0,0,0.65)',
          border: '1px solid rgba(200,160,75,0.8)',
          borderRadius: 4,
          color: '#e8c87a',
          fontFamily: 'monospace',
          fontWeight: 'bold',
          fontSize: 13,
          letterSpacing: 1,
          padding: '0 14px',
          height: 36,
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
        }}
      >{touchLandscape ? '🏆' : '🏆 RANKING'}</button>
      )}
      {import.meta.env.DEV && clickCoords && (
        <div
          style={{
            position: 'fixed',
            left: clickCoords.clientX + 14,
            top: clickCoords.clientY - 38,
            background: 'rgba(0,0,0,0.88)',
            border: '1px solid rgba(0,200,255,0.65)',
            borderRadius: 4,
            padding: '5px 10px',
            color: '#00e0ff',
            fontFamily: 'monospace',
            fontSize: 12,
            fontWeight: 'bold',
            pointerEvents: 'none',
            zIndex: 999,
            whiteSpace: 'nowrap',
            letterSpacing: '0.04em',
          }}
        >
          x:{clickCoords.wx}  y:{clickCoords.wy}{'  '}
          <span style={{ color: '#80ffcc', fontSize: 11 }}>✓ copiado</span>
        </div>
      )}
      <input
        ref={spriteUploadInputRef}
        type="file"
        accept="image/png,image/webp"
        onChange={handleSpriteUpload}
        style={{ display: 'none' }}
      />

      {/* Painel da galeria de sprites */}
      {showGallery && (
        <div
          onClick={() => setShowGallery(false)}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#12102a',
              border: '1px solid rgba(200,150,255,0.6)',
              borderRadius: 8,
              padding: '14px 16px',
              width: Math.min(cssW - 40, 520),
              maxHeight: Math.min(cssH - 60, 400),
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#dbbfff', fontFamily: 'monospace', fontWeight: 'bold', fontSize: 13 }}>
                🖼 GALERIA DE SPRITES
              </span>
              <button
                onClick={() => setShowGallery(false)}
                style={{
                  background: 'none', border: 'none', color: 'rgba(220,190,255,0.7)',
                  cursor: 'pointer', fontSize: 16, lineHeight: 1,
                }}
              >✕</button>
            </div>
            {gallerySprites.length === 0 ? (
              <div style={{ color: 'rgba(160,150,190,0.7)', fontFamily: 'monospace', fontSize: 11, textAlign: 'center', padding: '20px 0' }}>
                Nenhum sprite salvo ainda. Use UPLOAD para adicionar.
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
                gap: 8,
                overflowY: 'auto',
                paddingRight: 4,
              }}>
                {gallerySprites.map(sprite => (
                  <div
                    key={sprite.name}
                    style={{ position: 'relative' }}
                  >
                    {/* Badge "na fase" para sprites sem arquivo no servidor */}
                    {!sprite.onServer && (
                      <span style={{
                        position: 'absolute',
                        bottom: 22,
                        left: 0,
                        right: 0,
                        textAlign: 'center',
                        fontSize: 8,
                        fontFamily: 'monospace',
                        color: 'rgba(255,200,80,0.9)',
                        pointerEvents: 'none',
                        zIndex: 2,
                      }}>na fase</span>
                    )}
                    <button
                      onClick={() => placeGallerySprite(sprite.name, sprite.url)}
                      title={`Usar: ${sprite.name}${!sprite.onServer ? ' (apenas na fase)' : ''}`}
                      style={{
                        width: '100%',
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(200,150,255,0.3)',
                        borderRadius: 6,
                        padding: '6px 4px 4px',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 4,
                        transition: 'border-color 0.15s, background 0.15s',
                      }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(200,150,255,0.9)';
                        (e.currentTarget as HTMLButtonElement).style.background = 'rgba(200,150,255,0.1)';
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(200,150,255,0.3)';
                        (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)';
                      }}
                    >
                      <img
                        src={sprite.url}
                        alt={sprite.name}
                        style={{ width: 64, height: 64, objectFit: 'contain', imageRendering: 'pixelated' }}
                      />
                      <span style={{
                        color: 'rgba(200,185,230,0.85)',
                        fontFamily: 'monospace',
                        fontSize: 9,
                        wordBreak: 'break-all',
                        textAlign: 'center',
                        lineHeight: 1.3,
                      }}>
                        {sprite.name.replace(/\.[^.]+$/, '')}
                      </span>
                    </button>
                    {/* Botão deletar — aparece para todos os sprites */}
                    <button
                      onClick={e => deleteGallerySprite(sprite.name, sprite.onServer, e)}
                      title={sprite.onServer ? `Deletar ${sprite.name} do servidor` : `Remover ${sprite.name} da galeria`}
                      style={{
                        position: 'absolute',
                        top: 3,
                        right: 3,
                        width: 16,
                        height: 16,
                        background: 'rgba(180,30,30,0.85)',
                        border: '1px solid rgba(255,80,80,0.6)',
                        borderRadius: 3,
                        color: '#fff',
                        fontSize: 9,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 0,
                        fontWeight: 'bold',
                      }}
                    >✕</button>
                  </div>
                ))}
              </div>
            )}

            {/* Seção de tipos de objeto salvos */}
            {galleryTypes.length > 0 && (
              <div style={{ borderTop: '1px solid rgba(200,150,255,0.2)', paddingTop: 10 }}>
                <div style={{ color: 'rgba(180,160,220,0.8)', fontFamily: 'monospace', fontSize: 11, marginBottom: 6 }}>
                  🧱 TIPOS DE OBJETO
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {galleryTypes.map(type => {
                    // Cores e proporções visuais de cada tipo
                    type ShapeConfig = { fill: string; stroke: string; shape: 'wide' | 'tall' | 'square' | 'car' | 'circle' };
                    const shapes: Record<string, ShapeConfig> = {
                      platform:    { fill: '#3a5ccc', stroke: '#6688ff', shape: 'wide' },
                      wall:        { fill: '#996622', stroke: '#cc9944', shape: 'tall' },
                      obstacle:    { fill: '#cc3322', stroke: '#ff6655', shape: 'square' },
                      car:         { fill: '#cc9900', stroke: '#ffcc22', shape: 'car' },
                      tire:        { fill: '#444444', stroke: '#777777', shape: 'circle' },
                      tireHideout: { fill: '#553311', stroke: '#886633', shape: 'square' },
                      box:         { fill: '#8b5a2b', stroke: '#c88844', shape: 'square' },
                      pothole:     { fill: '#0a0a0c', stroke: '#5a5248', shape: 'tall' },
                    };
                    const cfg = shapes[type] ?? { fill: '#333', stroke: '#888', shape: 'square' };

                    const preview = (() => {
                      const base: React.CSSProperties = {
                        background: cfg.fill,
                        border: `2px solid ${cfg.stroke}`,
                        borderRadius: 3,
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.15)`,
                      };
                      if (cfg.shape === 'wide')   return { ...base, width: 54, height: 10, borderRadius: 2 };
                      if (cfg.shape === 'tall')   return { ...base, width: 14, height: 44 };
                      if (cfg.shape === 'car')    return { ...base, width: 60, height: 24, borderRadius: 4, position: 'relative' as const };
                      if (cfg.shape === 'circle') return { ...base, width: 22, height: 28, borderRadius: '40% 40% 50% 50%' };
                      return { ...base, width: 34, height: 28 };
                    })();

                    return (
                      <div key={type} style={{ position: 'relative' }}>
                        <button
                          onClick={() => placeObjectType(type as Platform['type'])}
                          title={`Colocar [${type}] na fase`}
                          style={{
                            width: 90,
                            background: 'rgba(255,255,255,0.04)',
                            border: '1px solid rgba(200,150,255,0.3)',
                            borderRadius: 6,
                            padding: '6px 4px 4px',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 6,
                            transition: 'border-color 0.15s, background 0.15s',
                          }}
                          onMouseEnter={e => {
                            (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(200,150,255,0.9)';
                            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(200,150,255,0.1)';
                          }}
                          onMouseLeave={e => {
                            (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(200,150,255,0.3)';
                            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)';
                          }}
                        >
                          {/* Miniatura visual */}
                          <div style={{ width: 64, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={preview} />
                          </div>
                          <span style={{
                            color: 'rgba(200,185,230,0.85)',
                            fontFamily: 'monospace',
                            fontSize: 9,
                            wordBreak: 'break-all',
                            textAlign: 'center',
                            lineHeight: 1.3,
                          }}>
                            {type.toUpperCase()}
                          </span>
                        </button>
                        {/* X para remover da galeria */}
                        <button
                          onClick={e => removeObjectTypeFromGallery(type, e)}
                          title={`Remover [${type}] da galeria`}
                          style={{
                            position: 'absolute',
                            top: 3,
                            right: 3,
                            width: 16,
                            height: 16,
                            background: 'rgba(180,30,30,0.85)',
                            border: '1px solid rgba(255,80,80,0.6)',
                            borderRadius: 3,
                            color: '#fff',
                            fontSize: 9,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: 0,
                            fontWeight: 'bold',
                          }}
                        >✕</button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Seção de objetos exatos salvos */}
            {galleryObjects.length > 0 && (
              <div style={{ borderTop: '1px solid rgba(200,150,255,0.2)', paddingTop: 10 }}>
                <div style={{ color: 'rgba(180,160,220,0.8)', fontFamily: 'monospace', fontSize: 11, marginBottom: 6 }}>
                  📦 OBJETOS EXATOS
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {galleryObjects.map((obj, idx) => (
                    <div key={idx} style={{ position: 'relative' }}>
                      <button
                        onClick={() => placeGalleryObject(obj)}
                        title={`Colocar "${obj.label}" (${obj.template.w}×${obj.template.h})`}
                        style={{
                          width: 90,
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(200,150,255,0.3)',
                          borderRadius: 6,
                          padding: '6px 4px 4px',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 6,
                          transition: 'border-color 0.15s, background 0.15s',
                        }}
                        onMouseEnter={e => {
                          (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(200,150,255,0.9)';
                          (e.currentTarget as HTMLButtonElement).style.background = 'rgba(200,150,255,0.1)';
                        }}
                        onMouseLeave={e => {
                          (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(200,150,255,0.3)';
                          (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)';
                        }}
                      >
                        <div style={{ width: 64, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <div style={{
                            width: Math.min(60, obj.template.w * 1.2),
                            height: Math.max(6, Math.min(40, obj.template.h * 1.2)),
                            background: '#3a5ccc',
                            border: '2px solid #6688ff',
                            borderRadius: 2,
                            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15)',
                          }} />
                        </div>
                        <span style={{
                          color: 'rgba(200,185,230,0.85)',
                          fontFamily: 'monospace',
                          fontSize: 9,
                          wordBreak: 'break-all',
                          textAlign: 'center',
                          lineHeight: 1.3,
                        }}>
                          {obj.label}
                        </span>
                      </button>
                      <button
                        onClick={e => removeGalleryObject(idx, e)}
                        title="Remover da galeria"
                        style={{
                          position: 'absolute',
                          top: 3,
                          right: 3,
                          width: 16,
                          height: 16,
                          background: 'rgba(180,30,30,0.85)',
                          border: '1px solid rgba(255,80,80,0.6)',
                          borderRadius: 3,
                          color: '#fff',
                          fontSize: 9,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: 0,
                          fontWeight: 'bold',
                        }}
                      >✕</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Painel do histórico de versões */}
      {showHistory && (
        <div
          onClick={() => setShowHistory(false)}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#101830',
              border: '1px solid rgba(120,160,220,0.6)',
              borderRadius: 8,
              padding: '14px 16px',
              width: Math.min(cssW - 40, 560),
              maxHeight: Math.min(cssH - 60, 460),
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              color: 'rgba(220,230,250,0.95)',
              fontFamily: 'monospace',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontSize: 13, color: 'rgba(180,210,255,0.95)' }}>
                ⟲ HISTÓRICO DE VERSÕES — level-patch.json
              </h3>
              <button
                onClick={() => setShowHistory(false)}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(180,210,255,0.4)',
                  color: 'rgba(220,230,250,0.9)',
                  borderRadius: 3,
                  padding: '2px 8px',
                  fontSize: 11,
                  cursor: 'pointer',
                }}
              >{t('FECHAR ✕')}</button>
            </div>
            <div style={{ fontSize: 10, color: 'rgba(160,180,210,0.75)' }}>
              Snapshots criados automaticamente a cada salvamento. Mantém os últimos 30. Restaurar grava o estado atual no histórico antes da troca (rede de segurança).
            </div>
            {historyMsg && (
              <div style={{
                padding: '6px 8px',
                background: 'rgba(40,60,100,0.6)',
                border: '1px solid rgba(120,160,220,0.5)',
                borderRadius: 3,
                fontSize: 11,
              }}>{historyMsg}</div>
            )}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              border: '1px solid rgba(80,100,140,0.4)',
              borderRadius: 4,
              background: 'rgba(0,0,0,0.3)',
            }}>
              {historyLoading ? (
                <div style={{ padding: 16, fontSize: 11, color: 'rgba(160,180,210,0.8)' }}>{t('Carregando...')}</div>
              ) : historySnapshots.length === 0 ? (
                <div style={{ padding: 16, fontSize: 11, color: 'rgba(160,180,210,0.8)' }}>
                  Nenhum snapshot ainda. Salve uma fase no editor para começar o histórico.
                </div>
              ) : (
                historySnapshots.map((snap) => {
                  // Decodifica timestamp do nome (ex: 2026-04-24T17-45-12-345Z.json)
                  let dateLabel = snap.file;
                  const m = snap.file.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2})-(\d{2})-(\d{2})/);
                  if (m) {
                    const iso = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`;
                    const d = new Date(iso);
                    if (!isNaN(d.getTime())) {
                      dateLabel = d.toLocaleString('pt-BR', {
                        day: '2-digit', month: '2-digit', year: 'numeric',
                        hour: '2-digit', minute: '2-digit', second: '2-digit',
                      });
                    }
                  }
                  return (
                    <div
                      key={snap.file}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 10px',
                        borderBottom: '1px solid rgba(80,100,140,0.25)',
                        fontSize: 11,
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ color: 'rgba(220,230,250,0.95)' }}>{dateLabel}</div>
                        <div style={{ fontSize: 10, color: 'rgba(140,170,200,0.75)' }}>
                          +{snap.addCount} add  −{snap.delCount} del  ·  {(snap.size / 1024).toFixed(1)} KB
                        </div>
                      </div>
                      <button
                        onClick={() => restoreHistorySnapshot(snap.file)}
                        disabled={historyLoading}
                        style={{
                          background: 'rgba(40,80,140,0.7)',
                          color: 'rgba(220,235,255,0.95)',
                          border: '1px solid rgba(120,180,255,0.6)',
                          borderRadius: 3,
                          padding: '4px 10px',
                          fontSize: 10,
                          fontFamily: 'monospace',
                          cursor: historyLoading ? 'wait' : 'pointer',
                          marginLeft: 8,
                          flexShrink: 0,
                        }}
                      >{t('RESTAURAR')}</button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {chapterOpen && (
        <div
          onClick={() => setChapterOpen(false)}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.92)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 300,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#000',
              border: '1px solid rgba(200,160,75,0.3)',
              borderRadius: 4,
              boxShadow: '0 12px 48px rgba(0,0,0,0.7)',
              width: 'min(752px, calc(100% - 40px))',
              maxHeight: '88vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              fontFamily: "Georgia, 'Times New Roman', serif",
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#161616', borderBottom: '1px solid rgba(200,160,75,0.3)', padding: '10px 16px', flexShrink: 0 }}>
              <span style={{ color: '#f0ead8', fontSize: 13, letterSpacing: 0.5, fontFamily: 'monospace' }}>
                {t('O PREÇO DA ORDEM — CAPÍTULO 1')}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  onClick={toggleChapterAudio}
                  title={t('Ouvir a narração do capítulo (em português)')}
                  aria-label={t('Ouvir a narração do capítulo (em português)')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    background: chapterAudioPlaying ? 'rgba(34,197,94,0.30)' : 'rgba(34,197,94,0.16)',
                    border: '2px solid #22c55e',
                    borderRadius: 999,
                    boxShadow: '0 0 14px rgba(34,197,94,0.45)',
                    color: '#bbf7d0',
                    cursor: 'pointer',
                    fontFamily: 'monospace',
                    fontSize: 15,
                    fontWeight: 'bold',
                    letterSpacing: 1,
                    padding: '5px 16px 5px 6px',
                    lineHeight: 1,
                    flexShrink: 0,
                  }}
                >
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 42,
                    height: 42,
                    borderRadius: '50%',
                    background: '#22c55e',
                    color: '#052e12',
                    fontSize: chapterAudioPlaying ? 15 : 19,
                    lineHeight: 1,
                    flexShrink: 0,
                  }}>{chapterAudioPlaying ? '❚❚' : '▶'}</span>
                  {chapterAudioPlaying ? t('❚❚ PAUSAR').replace('❚❚ ', '') : t('▶ OUVIR').replace('▶ ', '')}
                </button>
                {(chapterAudioPlaying || chapterAudioTime > 0) && (
                  <span style={{ color: '#9a917e', fontSize: 11, fontFamily: 'monospace' }}>
                    {Math.floor(chapterAudioTime / 60)}:{String(Math.floor(chapterAudioTime % 60)).padStart(2, '0')} / 6:21
                  </span>
                )}
                <button
                  onClick={() => setChapterOpen(false)}
                  style={{ background: 'none', border: 'none', color: '#f0ead8', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}
                >✕</button>
              </div>
            </div>
            <div ref={chapterScrollRef} style={{ overflowY: 'auto', background: '#000' }}>
              <div style={{ background: '#232323', border: '1px solid rgba(200,160,75,0.3)', borderRadius: 2, width: '680px', maxWidth: 'calc(100% - 24px)', margin: '20px auto', padding: '36px 48px 28px', color: '#ece7db' }}>
              <div style={{ textAlign: 'center', marginBottom: 28 }}>
                <div style={{ fontSize: 12, letterSpacing: 3, color: '#9a917e', marginBottom: 10 }}>{t('PARTE I — A QUEDA E O REFÚGIO')}</div>
                <div style={{ fontSize: 24, fontWeight: 'bold', letterSpacing: 1, color: '#f0ead8' }}>{t('CAPÍTULO 1')}</div>
                <div style={{ fontSize: 17, fontStyle: 'italic', color: '#d8d2c2', marginTop: 4 }}>{t('Linhas Invisíveis')}</div>
                <div style={{ fontSize: 12, color: '#9a917e', marginTop: 12 }}>{t('De Cristiano Mariano · Livro 1 — “Sobrevivência”')}</div>
              </div>
              {(langUi === 'en' ? CAPITULO_1_TEXTO_EN : CAPITULO_1_TEXTO).split('\n\n').slice(1).map((para, i) => (
                <p key={i} style={{ fontSize: 16, lineHeight: 1.9, textAlign: 'justify', margin: '0 0 1.1em' }}>
                  {para.split('\n').map((line, li) => {
                    const isDialogue = line.startsWith('— ');
                    const isDrone = isDialogue && (line.includes('Cidadão em situação irregular') || line.includes('Última advertência') || line.includes('Alvo fugiu') || line.includes('Citizen in an irregular situation') || line.includes('Final warning') || line.includes('Target fled'));
                    const lineColor = isDrone ? '#8fd8ff' : isDialogue ? '#e8c87a' : undefined;
                    return (
                      <span key={li}>
                        {li > 0 && <br />}
                        {lineColor ? <span style={{ color: lineColor }}>{line}</span> : line}
                      </span>
                    );
                  })}
                </p>
              ))}
              <div style={{ textAlign: 'center', fontSize: 12, color: '#9a917e', marginTop: 8 }}>{t('— fim do capítulo 1 —')}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Aviso fino da corrida online (sala, oponente terminou, reconexão) */}
      {onlineNotice && (
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(12,18,38,0.85)',
            border: '1px solid rgba(50,210,255,0.5)',
            borderRadius: 6,
            color: '#cfeeff',
            fontFamily: 'monospace',
            fontSize: 12,
            padding: '6px 12px',
            zIndex: 250,
            whiteSpace: 'nowrap',
            maxWidth: 'calc(100% - 24px)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >{onlineNotice}</div>
      )}

      {/* Aviso curto do controle USB (conectou/desconectou) */}
      {padNotice && (
        <div
          style={{
            position: 'absolute',
            top: onlineNotice ? 44 : 8,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(12,18,38,0.85)',
            border: '1px solid rgba(200,160,75,0.55)',
            borderRadius: 6,
            color: '#ffe9b8',
            fontFamily: 'monospace',
            fontSize: 12,
            padding: '6px 12px',
            zIndex: 250,
            whiteSpace: 'nowrap',
            maxWidth: 'calc(100% - 24px)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            pointerEvents: 'none',
          }}
        >{padNotice}</div>
      )}

      {/* Lobby da corrida 1v1 ao vivo — mesmo padrão do painel do ranking */}
      {onlinePanel && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 300,
          }}
        >
          <div
            style={{
              background: '#171008',
              border: '2px solid rgba(200,160,75,0.7)',
              borderRadius: 8,
              padding: '18px 20px',
              width: Math.min(cssW - 40, 440),
              maxHeight: 'calc(100% - 24px)',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              fontFamily: 'monospace',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#e8c87a', fontWeight: 'bold', fontSize: 15, letterSpacing: 1 }}>
                {onlinePanel.mode === 'result' ? '🏁 RESULTADO ONLINE' : '🌐 CORRIDA ONLINE 1V1'}
              </span>
              <button
                onClick={() => closeOnlinePanelBackToRace()}
                style={{ background: 'none', border: 'none', color: 'rgba(232,200,122,0.7)', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}
              >✕</button>
            </div>
            {onlineConfig !== null && onlinePanel.mode !== 'lobby' && (
              <div style={{ color: 'rgba(200,176,144,0.8)', fontSize: 11 }}>
                {onlineConfigLabel(onlineConfig)}
              </div>
            )}

            {onlinePanel.mode === 'lobby' && (
              <>
                {/* Apelido — vale para os três caminhos */}
                <input
                  autoFocus
                  value={rankingNickname}
                  maxLength={20}
                  placeholder="Seu apelido"
                  onChange={e => setRankingNickname(e.target.value)}
                  style={{
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(200,160,75,0.5)',
                    borderRadius: 6,
                    color: '#fff',
                    fontFamily: 'monospace',
                    fontSize: 15,
                    padding: '10px 12px',
                    outline: 'none',
                  }}
                />

                {/* 1) JOGAR AGORA — caminho rápido, no topo */}
                <button
                  onClick={() => openRoomList()}
                  style={{
                    background: '#ffcd5a',
                    border: 'none',
                    borderRadius: 6,
                    color: '#171008',
                    fontFamily: 'monospace',
                    fontSize: 17,
                    fontWeight: 'bold',
                    letterSpacing: 1,
                    padding: '14px 0',
                    cursor: 'pointer',
                    boxShadow: '0 0 18px rgba(255,205,90,0.35)',
                  }}
                >🎲 JOGAR AGORA</button>
                <div style={{ color: 'rgba(240,214,150,0.95)', fontSize: 12, fontWeight: 'bold', textAlign: 'center', marginTop: -6 }}>
                  Entre numa sala pública que já está esperando jogador.
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#e8c87a', fontSize: 15, fontWeight: 'bold', letterSpacing: 1, textTransform: 'uppercase' }}>
                  <span style={{ flex: 1, borderTop: '1px solid rgba(200,160,75,0.55)' }} />
                  <span>ou crie a sua sala</span>
                  <span style={{ flex: 1, borderTop: '1px solid rgba(200,160,75,0.55)' }} />
                </div>

                {/* 2) CRIE SUA SALA — configurações + criar */}
                {([
                  { label: 'DRONE', value: raceConfigUi.drone ? 'SIM' : 'NÃO',
                    toggle: () => { const v = !raceConfigUi.drone; raceDroneEnabledRef.current = v; setRaceConfigUi(c => ({ ...c, drone: v })); } },
                  { label: 'CHECKPOINTS', value: raceConfigUi.checkpoints ? 'SIM' : 'NÃO',
                    toggle: () => { const v = !raceConfigUi.checkpoints; raceCheckpointsEnabledRef.current = v; setRaceConfigUi(c => ({ ...c, checkpoints: v })); } },
                  { label: 'VITÓRIAS P/ VENCER', value: String(raceConfigUi.rounds),
                    toggle: () => { const v = (raceConfigUi.rounds % 3 + 1) as 1 | 2 | 3; raceRoundTargetRef.current = v; setRaceConfigUi(c => ({ ...c, rounds: v })); } },
                ] as const).map((row) => (
                  <button
                    key={row.label}
                    onClick={row.toggle}
                    style={{
                      background: '#c89b4b',
                      border: '1px solid rgba(23,16,8,0.35)',
                      borderRadius: 6,
                      color: '#171008',
                      fontFamily: 'monospace',
                      fontSize: 13,
                      padding: '9px 0',
                      cursor: 'pointer',
                    }}
                  >{row.label}:&nbsp;&nbsp;◀&nbsp; <b>{row.value}</b> &nbsp;▶</button>
                ))}
                <button
                  onClick={() => openVisibilityChoice()}
                  style={{
                    background: '#ffcd5a',
                    border: 'none',
                    borderRadius: 6,
                    color: '#171008',
                    fontFamily: 'monospace',
                    fontSize: 15,
                    fontWeight: 'bold',
                    letterSpacing: 1,
                    padding: '12px 0',
                    cursor: 'pointer',
                  }}
                >{t('CRIAR SALA')}</button>
                <div style={{ color: 'rgba(240,214,150,0.95)', fontSize: 12, fontWeight: 'bold', textAlign: 'center', marginTop: -6 }}>
                  Pública (vai para a lista) ou privada (só com código) — você escolhe ao criar.
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#e8c87a', fontSize: 15, fontWeight: 'bold', letterSpacing: 1, textTransform: 'uppercase' }}>
                  <span style={{ flex: 1, borderTop: '1px solid rgba(200,160,75,0.55)' }} />
                  <span>ou jogue com código</span>
                  <span style={{ flex: 1, borderTop: '1px solid rgba(200,160,75,0.55)' }} />
                </div>

                {/* 3) JOGAR NO PRIVADO — código de 4 letras */}
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    value={onlinePanel.roomCode}
                    maxLength={4}
                    placeholder="CÓDIGO"
                    onChange={e => setOnlinePanel(prev => prev && prev.mode === 'lobby' ? { ...prev, roomCode: e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4) } : prev)}
                    style={{
                      background: 'rgba(255,255,255,0.07)',
                      border: '1px solid rgba(200,160,75,0.5)',
                      borderRadius: 6,
                      color: '#fff',
                      fontFamily: 'monospace',
                      fontSize: 15,
                      padding: '10px 12px',
                      outline: 'none',
                      width: 120,
                      textTransform: 'uppercase',
                      letterSpacing: 2,
                    }}
                  />
                  <button
                    onClick={() => joinOnlineRoom(onlinePanel.roomCode)}
                    disabled={onlinePanel.roomCode.length !== 4}
                    style={{
                      background: onlinePanel.roomCode.length === 4 ? '#c89b4b' : 'rgba(200,160,75,0.3)',
                      border: 'none',
                      borderRadius: 6,
                      color: '#171008',
                      fontFamily: 'monospace',
                      fontSize: 14,
                      fontWeight: 'bold',
                      letterSpacing: 1,
                      padding: '11px 0',
                      flex: 1,
                      cursor: onlinePanel.roomCode.length === 4 ? 'pointer' : 'default',
                    }}
                  >{t('ENTRAR COM CÓDIGO')}</button>
                </div>
                <div style={{ color: 'rgba(240,214,150,0.95)', fontSize: 12, fontWeight: 'bold', textAlign: 'center', marginTop: -6 }}>
                  Recebeu um código de 4 letras? Digite para entrar direto na sala do seu oponente.
                </div>
              </>
            )}

            {onlinePanel.mode === 'visibility' && (
              <>
                <div style={{ color: '#fff', fontSize: 13, textAlign: 'center' }}>
                  A sala é pública ou privada?
                </div>
                <div style={{ color: 'rgba(200,176,144,0.8)', fontSize: 11, textAlign: 'center' }}>
                  {onlineConfig !== null ? onlineConfigLabel(onlineConfig) : ' '}
                </div>
                <button
                  onClick={() => createOnlineRoom('public')}
                  style={{
                    background: '#c89b4b',
                    border: 'none',
                    borderRadius: 6,
                    color: '#171008',
                    fontFamily: 'monospace',
                    fontSize: 14,
                    fontWeight: 'bold',
                    letterSpacing: 1,
                    padding: '11px 0',
                    cursor: 'pointer',
                  }}
                >{t('PÚBLICA')}</button>
                <div style={{ color: 'rgba(200,176,144,0.55)', fontSize: 11, textAlign: 'center' }}>
                  Aparece na lista de salas esperando jogador.
                </div>
                <button
                  onClick={() => createOnlineRoom('private')}
                  style={{
                    background: '#c89b4b',
                    border: 'none',
                    borderRadius: 6,
                    color: '#171008',
                    fontFamily: 'monospace',
                    fontSize: 14,
                    fontWeight: 'bold',
                    letterSpacing: 1,
                    padding: '11px 0',
                    cursor: 'pointer',
                  }}
                >{t('PRIVADA')}</button>
                <div style={{ color: 'rgba(200,176,144,0.55)', fontSize: 11, textAlign: 'center' }}>
                  Só entra quem tiver o código de 4 letras.
                </div>
                <button
                  onClick={() => openOnlineLobby()}
                  style={{ background: 'none', border: 'none', color: 'rgba(232,200,122,0.8)', fontFamily: 'monospace', fontSize: 12, cursor: 'pointer' }}
                >{t('Voltar')}</button>
              </>
            )}

            {onlinePanel.mode === 'rooms' && (
              <>
                <div style={{ color: '#fff', fontSize: 13, textAlign: 'center' }}>
                  Salas públicas esperando jogador
                </div>
                {onlinePanel.loading && onlinePanel.rooms.length === 0 ? (
                  <div style={{ color: 'rgba(200,176,144,0.8)', fontSize: 12, textAlign: 'center' }}>{t('Carregando salas…')}</div>
                ) : onlinePanel.rooms.length === 0 ? (
                  <>
                    <div style={{ color: 'rgba(200,176,144,0.8)', fontSize: 12, textAlign: 'center' }}>
                      Nenhuma sala pública aguardando — crie uma sala.
                    </div>
                    <button
                      onClick={() => openVisibilityChoice()}
                      style={{
                        background: '#c89b4b',
                        border: 'none',
                        borderRadius: 6,
                        color: '#171008',
                        fontFamily: 'monospace',
                        fontSize: 14,
                        fontWeight: 'bold',
                        letterSpacing: 1,
                        padding: '11px 0',
                        cursor: 'pointer',
                      }}
                    >{t('CRIAR SALA')}</button>
                  </>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 260, overflowY: 'auto' }}>
                    {onlinePanel.rooms.map((room) => (
                      <button
                        key={room.room}
                        onClick={() => confirmJoinRoom(room)}
                        style={{
                          background: '#c89b4b',
                          border: '1px solid rgba(23,16,8,0.35)',
                          borderRadius: 6,
                          padding: '10px 12px',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontFamily: 'monospace',
                        }}
                      >
                        <div style={{ color: '#171008', fontSize: 13, fontWeight: 'bold' }}>
                          Sala de {room.hostNickname || 'Oponente'}
                        </div>
                        <div style={{ color: 'rgba(23,16,8,0.75)', fontSize: 11, marginTop: 2 }}>
                          {onlineConfigLabel(room.config)}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => refreshRoomList()}
                    style={{
                      background: '#c89b4b',
                      border: 'none',
                      borderRadius: 6,
                      color: '#171008',
                      fontFamily: 'monospace',
                      fontSize: 12,
                      fontWeight: 'bold',
                      padding: '9px 0',
                      flex: 1,
                      cursor: 'pointer',
                    }}
                  >{t('ATUALIZAR')}</button>
                  <button
                    onClick={() => openOnlineLobby()}
                    style={{
                      background: '#c89b4b',
                      border: 'none',
                      borderRadius: 6,
                      color: '#171008',
                      fontFamily: 'monospace',
                      fontSize: 12,
                      padding: '9px 0',
                      flex: 1,
                      cursor: 'pointer',
                    }}
                  >{t('VOLTAR')}</button>
                </div>
              </>
            )}

            {onlinePanel.mode === 'confirm' && (
              <>
                <div style={{ color: '#fff', fontSize: 14, textAlign: 'center', fontWeight: 'bold' }}>
                  Entrar na sala de {onlinePanel.room.hostNickname || 'Oponente'}?
                </div>
                <div style={{ color: 'rgba(200,176,144,0.85)', fontSize: 12, textAlign: 'center' }}>
                  {onlineConfigLabel(onlinePanel.room.config)}
                </div>
                <button
                  onClick={() => joinListedRoom(onlinePanel.room)}
                  style={{
                    background: '#c89b4b',
                    border: 'none',
                    borderRadius: 6,
                    color: '#171008',
                    fontFamily: 'monospace',
                    fontSize: 14,
                    fontWeight: 'bold',
                    letterSpacing: 1,
                    padding: '11px 0',
                    cursor: 'pointer',
                  }}
                >{t('SIM')}</button>
                <button
                  onClick={() => openRoomList()}
                  style={{
                    background: '#c89b4b',
                    border: 'none',
                    borderRadius: 6,
                    color: '#171008',
                    fontFamily: 'monospace',
                    fontSize: 14,
                    fontWeight: 'bold',
                    letterSpacing: 1,
                    padding: '11px 0',
                    cursor: 'pointer',
                  }}
                >{t('NÃO')}</button>
              </>
            )}

            {onlinePanel.mode === 'waiting' && (
              <>
                {!onlinePanel.isPublic && (
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ color: '#c8b090', fontSize: 12 }}>{t('Código da sala')}</div>
                    <div style={{ color: '#fff', fontSize: 34, fontWeight: 'bold', letterSpacing: 6 }}>
                      {onlinePanel.roomCode}
                    </div>
                  </div>
                )}
                <div style={{ color: '#fff', fontSize: 13, textAlign: 'center' }}>
                  {onlinePanel.opponentNickname
                    ? `Oponente: ${onlinePanel.opponentNickname} — a largada começa em instantes!`
                    : onlinePanel.isPublic
                      ? 'Sala pública — aguardando oponente…'
                      : onlinePanel.rematch
                        ? 'Aguardando o oponente aceitar a revanche…'
                        : 'Aguardando o oponente entrar na sala…'}
                </div>
                {onlinePanel.seriesScore && onlineConfig !== null && onlineConfig.rounds > 1 && (
                  <div style={{ color: '#e8c87a', fontSize: 13, textAlign: 'center', fontWeight: 'bold' }}>
                    Placar da série: Você {onlinePanel.seriesScore.me} × {onlinePanel.seriesScore.opponent} {onlinePanel.opponentNickname ?? 'Oponente'}
                  </div>
                )}
                <button
                  onClick={() => void leaveOnline()}
                  style={{ background: 'none', border: 'none', color: 'rgba(232,200,122,0.8)', fontFamily: 'monospace', fontSize: 12, cursor: 'pointer' }}
                >{t('Sair da sala')}</button>
              </>
            )}

            {onlinePanel.mode === 'result' && (
              <>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ color: '#fff', fontSize: 22, fontWeight: 'bold' }}>
                    {onlinePanel.winner === 'me' ? t('🏆 VOCÊ VENCEU!') : '😞 O OPONENTE VENCEU'}
                  </div>
                  {onlinePanel.reason === 'walkover' && (
                    <div style={{ color: 'rgba(200,176,144,0.8)', fontSize: 12, marginTop: 4 }}>
                      {onlinePanel.winner === 'me'
                        ? 'Vitória por W.O. — o oponente saiu no meio da corrida.'
                        : 'Derrota por W.O. — você saiu no meio da corrida.'}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#fff' }}>
                    <span>{t('Você')}</span>
                    <span style={{ color: '#e8c87a', fontWeight: 'bold' }}>
                      {onlinePanel.myTime !== null
                        ? formatRaceTime(onlinePanel.myTime)
                        : onlinePanel.myDnf || (onlinePanel.reason === 'walkover' && onlinePanel.winner === 'opponent')
                          ? 'desistiu'
                          : '—'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#fff' }}>
                    <span>{onlinePanel.opponentNickname ?? 'Oponente'}</span>
                    <span style={{ color: '#e8c87a', fontWeight: 'bold' }}>
                      {onlinePanel.opponentTime !== null
                        ? formatRaceTime(onlinePanel.opponentTime)
                        : onlinePanel.opponentDnf || (onlinePanel.reason === 'walkover' && onlinePanel.winner === 'me')
                          ? 'desistiu'
                          : '—'}
                    </span>
                  </div>
                  {onlinePanel.seriesScore && onlineConfig !== null && onlineConfig.rounds > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#e8c87a', fontWeight: 'bold', borderTop: '1px solid rgba(200,160,75,0.4)', paddingTop: 4 }}>
                      <span>{t('Placar da série')}</span>
                      <span>Você {onlinePanel.seriesScore.me} × {onlinePanel.seriesScore.opponent} {onlinePanel.opponentNickname ?? 'Oponente'}</span>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => startOnlineRematch()}
                  style={{
                    background: '#c89b4b',
                    border: 'none',
                    borderRadius: 6,
                    color: '#171008',
                    fontFamily: 'monospace',
                    fontSize: 14,
                    fontWeight: 'bold',
                    letterSpacing: 1,
                    padding: '11px 0',
                    cursor: 'pointer',
                  }}
                >{t('REVANCHE')}</button>
                <button
                  onClick={() => void leaveOnline()}
                  style={{ background: 'none', border: 'none', color: 'rgba(232,200,122,0.8)', fontFamily: 'monospace', fontSize: 12, cursor: 'pointer' }}
                >{t('Sair para o menu')}</button>
              </>
            )}

            {onlinePanel.mode !== 'result' && onlinePanel.error && (
              <div style={{ color: '#ff9a8a', fontSize: 12 }}>{onlinePanel.error}</div>
            )}
          </div>
        </div>
      )}

      {rankingPanel && (
        <div
          onClick={closeRankingPanel}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 300,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#171008',
              border: '2px solid rgba(200,160,75,0.7)',
              borderRadius: 8,
              padding: '18px 20px',
              width: Math.min(cssW - 40, 440),
              maxHeight: Math.min(cssH - 40, 460),
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              fontFamily: 'monospace',
              overflowY: 'auto',
            }}
          >
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#e8c87a', fontWeight: 'bold', fontSize: 15, letterSpacing: 1, textAlign: 'center' }}>
                {rankingPanel.mode === 'submit' ? t('🏆 VOCÊ VENCEU!') : t('🏆 RANKING ONLINE')}
              </span>
              <button
                onClick={closeRankingPanel}
                style={{ position: 'absolute', right: 0, background: 'none', border: 'none', color: 'rgba(232,200,122,0.7)', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}
              >✕</button>
            </div>

            {rankingPanel.mode === 'submit' ? (
              <>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ color: '#c8b090', fontSize: 12 }}>{t('Seu tempo')}</div>
                  <div style={{ color: '#fff', fontSize: 34, fontWeight: 'bold', letterSpacing: 1 }}>
                    {formatRaceTime(rankingPanel.timeMs)}
                  </div>
                  <div style={{ color: 'rgba(200,176,144,0.7)', fontSize: 11 }}>
                    {describeRaceConfig(rankingPanel.config)}
                  </div>
                </div>
                <input
                  autoFocus
                  value={rankingNickname}
                  maxLength={20}
                  placeholder="Seu apelido"
                  onChange={e => setRankingNickname(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') void submitRankingTime(); }}
                  style={{
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(200,160,75,0.5)',
                    borderRadius: 6,
                    color: '#fff',
                    fontFamily: 'monospace',
                    fontSize: 15,
                    padding: '10px 12px',
                    outline: 'none',
                  }}
                />
                {rankingSubmitError && (
                  <div style={{ color: '#ff9a8a', fontSize: 12 }}>{rankingSubmitError}</div>
                )}
                <button
                  onClick={() => void submitRankingTime()}
                  disabled={rankingSubmitStatus === 'sending'}
                  style={{
                    background: rankingSubmitStatus === 'sending' ? 'rgba(200,160,75,0.3)' : '#c89b4b',
                    border: 'none',
                    borderRadius: 6,
                    color: '#171008',
                    fontFamily: 'monospace',
                    fontSize: 14,
                    fontWeight: 'bold',
                    letterSpacing: 1,
                    padding: '11px 0',
                    cursor: rankingSubmitStatus === 'sending' ? 'default' : 'pointer',
                  }}
                >{rankingSubmitStatus === 'sending' ? t('ENVIANDO…') : t('ENVIAR PARA O RANKING')}</button>
                <button
                  onClick={() => {
                    setRankingTab(isStoryRankingConfig(rankingPanel.config) ? 'story' : 'race');
                    setRankingPanel({ mode: 'board', config: rankingPanel.config });
                  }}
                  style={{ background: 'none', border: 'none', color: 'rgba(232,200,122,0.8)', fontFamily: 'monospace', fontSize: 12, cursor: 'pointer' }}
                >{t('Ver ranking sem enviar →')}</button>
                <div style={{ color: 'rgba(200,176,144,0.55)', fontSize: 11, textAlign: 'center' }}>
                  Sem login — seu apelido e seu tempo ficam públicos no ranking.
                </div>
              </>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                  <button
                    onClick={() => setRankingTab('story')}
                    style={rankingCategoryBtn(rankingTab === 'story')}
                  >{t('História')}</button>
                  <button
                    onClick={() => setRankingTab('race')}
                    style={rankingCategoryBtn(rankingTab === 'race')}
                  >{t('Corrida')}</button>
                </div>
                <div style={{ color: 'rgba(200,176,144,0.8)', fontSize: 11 }}>
                  {describeRaceConfig(rankingTab === 'story' ? STORY_RANKING_CONFIG : rankingPanel.config)}
                </div>
                {rankingTab === 'story' ? (
                  <div style={{ color: 'rgba(200,176,144,0.55)', fontSize: 11 }}>
                    Modo História — vale só o tempo, quem chega primeiro.
                  </div>
                ) : (
                <div style={{ display: 'flex', alignItems: 'stretch' }}>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                    <span style={{ color: 'rgba(200,176,144,0.7)', fontSize: 11 }}>{t('Melhor de')}</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {([1, 2, 3] as const).map(n => (
                        <button
                          key={n}
                          onClick={() => setRankingPanel({ mode: 'board', config: { ...rankingPanel.config, rounds: n } })}
                          style={rankingCategoryBtn(rankingPanel.config.rounds === n)}
                        >{n}</button>
                      ))}
                    </div>
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, borderLeft: '1px solid rgba(200,160,75,0.35)' }}>
                    <span style={{ color: 'rgba(200,176,144,0.7)', fontSize: 11 }}>Drone</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {([true, false] as const).map(v => (
                        <button
                          key={String(v)}
                          onClick={() => setRankingPanel({ mode: 'board', config: { ...rankingPanel.config, droneEnabled: v } })}
                          style={rankingCategoryBtn(rankingPanel.config.droneEnabled === v)}
                        >{v ? 'sim' : 'não'}</button>
                      ))}
                    </div>
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, borderLeft: '1px solid rgba(200,160,75,0.35)' }}>
                    <span style={{ color: 'rgba(200,176,144,0.7)', fontSize: 11 }}>Checkpoints</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {([true, false] as const).map(v => (
                        <button
                          key={String(v)}
                          onClick={() => setRankingPanel({ mode: 'board', config: { ...rankingPanel.config, checkpointsEnabled: v } })}
                          style={rankingCategoryBtn(rankingPanel.config.checkpointsEnabled === v)}
                        >{v ? 'sim' : 'não'}</button>
                      ))}
                    </div>
                  </div>
                </div>
                )}
                {rankingPending && rankingViewConfig &&
                  rankingPending.config.rounds === rankingViewConfig.rounds &&
                  rankingPending.config.droneEnabled === rankingViewConfig.droneEnabled &&
                  rankingPending.config.checkpointsEnabled === rankingViewConfig.checkpointsEnabled && (
                  <button
                    onClick={() => setRankingPanel({ mode: 'submit', timeMs: rankingPending.timeMs, config: rankingPending.config })}
                    style={{
                      background: '#c89b4b',
                      border: 'none',
                      borderRadius: 6,
                      color: '#171008',
                      fontFamily: 'monospace',
                      fontSize: 12,
                      fontWeight: 'bold',
                      padding: '9px 0',
                      cursor: 'pointer',
                    }}
                  >Enviar meu tempo de {formatRaceTime(rankingPending.timeMs)}</button>
                )}
                {leaderboardQuery.isPending ? (
                  <div style={{ color: 'rgba(200,176,144,0.7)', fontSize: 12, textAlign: 'center', padding: '20px 0' }}>
                    Carregando ranking…
                  </div>
                ) : leaderboardQuery.isError ? (
                  <div style={{ textAlign: 'center', padding: '12px 0' }}>
                    <div style={{ color: '#ff9a8a', fontSize: 12, marginBottom: 10 }}>
                      Não foi possível carregar o ranking.
                    </div>
                    <button
                      onClick={() => void leaderboardQuery.refetch()}
                      style={{ background: '#c89b4b', border: 'none', borderRadius: 6, color: '#171008', fontFamily: 'monospace', fontSize: 12, fontWeight: 'bold', padding: '8px 16px', cursor: 'pointer' }}
                    >{t('TENTAR NOVAMENTE')}</button>
                  </div>
                ) : (leaderboardQuery.data?.entries.length ?? 0) === 0 ? (
                  <div style={{ color: 'rgba(200,176,144,0.7)', fontSize: 12, textAlign: 'center', padding: '20px 0' }}>
                    Nenhum tempo registrado ainda.
                    <br />Seja o primeiro!
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {leaderboardQuery.data!.entries.map(entry => (
                      <div
                        key={`${entry.rank}-${entry.nickname}-${entry.createdAt}`}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          background: rankingSubmittedRank === entry.rank ? 'rgba(200,155,75,0.28)' : 'rgba(255,255,255,0.04)',
                          border: rankingSubmittedRank === entry.rank ? '1px solid rgba(200,160,75,0.8)' : '1px solid transparent',
                          borderRadius: 6,
                          padding: '7px 10px',
                          fontSize: 13,
                        }}
                      >
                        <span style={{ color: entry.rank <= 3 ? '#e8c87a' : 'rgba(200,176,144,0.8)', fontWeight: 'bold', width: 28 }}>
                          {entry.rank}º
                        </span>
                        <span style={{ color: '#fff', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {entry.nickname}
                        </span>
                        <span style={{ color: '#e8c87a', fontWeight: 'bold' }}>
                          {formatRaceTime(entry.timeMs)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {leaderboardQuery.data && leaderboardQuery.data.total > 0 && (
                  <div style={{ color: 'rgba(200,176,144,0.55)', fontSize: 11, textAlign: 'center' }}>
                    {leaderboardQuery.data.total} {leaderboardQuery.data.total === 1 ? 'tempo registrado' : 'tempos registrados'}
                    {rankingSubmittedRank ? ` • Você ficou em ${rankingSubmittedRank}º!` : ''}
                  </div>
                )}
              </>
            )}
            <button
              onClick={closeRankingPanel}
              style={{
                background: '#ffcd5a',
                border: 'none',
                borderRadius: 6,
                color: '#171008',
                fontFamily: 'monospace',
                fontSize: 14,
                fontWeight: 'bold',
                letterSpacing: 1,
                padding: '11px 0',
                cursor: 'pointer',
              }}
            >OK</button>
          </div>
        </div>
      )}

      {/* Mobile controls — overlay absolutely positioned */}
      <MobileControls
        keysRef={keysRef}
        spaceJustPressed={spaceJustPressed}
        inMenu={inMenu}
        phase={phaseUi}
        submenuOpen={submenuOpen}
        navUpRef={pauseUpJustPressed}
        navDownRef={pauseDownJustPressed}
        navLeftRef={raceLeftJustPressed}
        navRightRef={raceRightJustPressed}
        swapJustPressed={swapJustPressedRef}
        knifeJustPressed={knifeJustPressedRef}
        fase3Ref={fase3Ref}
        fase4cRef={fase4cRef}
        touchAimRef={fase3TouchAimRef}
        onPausePress={() => {
          // Num submenu (corrida CPU, opções, online) o botão é VOLTAR.
          // Na gameplay faz o papel do ESC: pausa e retoma — exceto no
          // online, onde pausar congelaria o relógio local.
          if (submenuOpenRef.current || !onlineActiveRef.current) {
            escJustPressed.current = true;
          }
        }}
      />
    </div>
  );
}

function MobileControls({
  keysRef,
  spaceJustPressed,
  inMenu,
  phase,
  submenuOpen,
  navUpRef,
  navDownRef,
  navLeftRef,
  navRightRef,
  swapJustPressed,
  knifeJustPressed,
  fase3Ref,
  fase4cRef,
  touchAimRef,
  onPausePress,
}: {
  keysRef: React.MutableRefObject<Keys>;
  spaceJustPressed: React.MutableRefObject<boolean>;
  inMenu: boolean;
  phase: string;
  submenuOpen: boolean;
  navUpRef: React.MutableRefObject<boolean>;
  navDownRef: React.MutableRefObject<boolean>;
  navLeftRef: React.MutableRefObject<boolean>;
  navRightRef: React.MutableRefObject<boolean>;
  swapJustPressed: React.MutableRefObject<boolean>;
  knifeJustPressed: React.MutableRefObject<boolean>;
  fase3Ref: React.MutableRefObject<Fase3State | null>;
  fase4cRef: React.MutableRefObject<Fase4cState | null>;
  touchAimRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  onPausePress: () => void;
}) {
  const [isTouch] = useState(() => isTouchDevice());
  const [isPortrait, setIsPortrait] = useState(() => window.innerHeight > window.innerWidth);
  const joystickRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const joystickPointer = useRef<number | null>(null);
  const joyDirRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  // Direcional de mira na Fase 3: Palito sniper E faca da Jay
  // (Cris, 2026-12-22) — mesmo direcional, layout igual pros dois
  // (trocar de herói não desloca o direcional de andar).
  const [palitoActive, setPalitoActive] = useState(false);
  const [jayActive, setJayActive] = useState(false);
  // Palito é o herói ATIVO: ele não pula (rifle pesa, Cris
  // 2026-12-22: 'não precisa ter o botão pular no touch. só de
  // atirar mesmo') — o botão PULAR SOME da pilha enquanto ele
  // estiver ativo (fica só o ATIRAR; os demais botões não se
  // mexem, o espaço dele fica vazio). Jay de volta: PULAR volta
  // no lugar de sempre. Teclado Espaço/controle ✕ seguem gatilho.
  const [palitoHero, setPalitoHero] = useState(false);
  const [fase4Active, setFase4Active] = useState(false);
  const [fase4Shoot, setFase4Shoot] = useState(false);
  const aimJoystickRef = useRef<HTMLDivElement>(null);
  const [aimKnob, setAimKnob] = useState({ x: 0, y: 0 });
  const aimJoystickPointer = useRef<number | null>(null);
  // Dono do ponteiro de cada botão segurado: um segundo dedo no
  // mesmo botão não rouba nem solta o primeiro (2026-12-22).
  const shootPointer = useRef<number | null>(null);
  const shootPointer2 = useRef<number | null>(null); // ATIRAR esquerdo do Palito
  const jumpPointer = useRef<number | null>(null);
  useEffect(() => {
    if (!isTouch) return;
    const id = setInterval(() => {
      const inFase3 = phaseRef.current === 'fase3'
        && fase3Ref.current?.act === 'tiroteio';
      const inFase4 = phaseRef.current === 'fase4';
      setFase4Active((prev) => (prev === inFase4 ? prev : inFase4));
      const f4Shoot = inFase4 && !fase4cRef.current;
      setFase4Shoot((prev) => (prev === f4Shoot ? prev : f4Shoot));
      const on = inFase3; // mira p/ Palito (tiro) e Jay (faca)
      setPalitoActive((prev) => (prev === on ? prev : on));
      const jay = inFase3 && fase3Ref.current?.activeHero === 'jay';
      setJayActive((prev) => (prev === jay ? prev : jay));
      const pal = inFase3 && fase3Ref.current?.activeHero === 'palito';
      setPalitoHero((prev) => (prev === pal ? prev : pal));
      // PULAR some com o Palito: dedo que estava segurando ele na
      // troca não fica grudado atirando invisível (só o toque —
      // Espaço do teclado/✕ do controle não passam por aqui).
      if (pal && jumpPointer.current !== null) {
        jumpPointer.current = null;
        keysRef.current.space = false;
      }
      if (!on && touchAimRef.current.active) {
        touchAimRef.current.active = false;
        aimJoystickPointer.current = null;
        setAimKnob({ x: 0, y: 0 });
      }
    }, 120);
    return () => clearInterval(id);
  }, [isTouch, fase3Ref, touchAimRef, keysRef]);

  // Nos menus (inicial, pausa, pré-corrida), empurrar o direcional
  // navega como as setas do teclado — com repetição se segurar.
  useEffect(() => {
    if (!isTouch) return;
    const fire = () => {
      const ph = phaseRef.current;
      if (ph !== 'menu' && ph !== 'paused' && ph !== 'fase2' && ph !== 'fase4') return;
      const d = joyDirRef.current;
      if (d.y < 0) navUpRef.current = true;
      else if (d.y > 0) navDownRef.current = true;
      if (d.x < 0) navLeftRef.current = true;
      else if (d.x > 0) navRightRef.current = true;
    };
    const id = setInterval(fire, 240);
    return () => clearInterval(id);
  }, [isTouch, navUpRef, navDownRef, navLeftRef, navRightRef]);

  useEffect(() => {
    const check = () => setIsPortrait(window.innerHeight > window.innerWidth);
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);

  useEffect(() => {
    if (!isTouch) return;
    const lock = async () => {
      try { await (screen.orientation as any).lock('landscape'); } catch { /* unsupported */ }
    };
    lock();
  }, [isTouch]);

  if (!isTouch) return null;

  if (isPortrait) {
    return (
      <div style={{
        position: 'fixed', inset: 0,
        background: 'rgba(8,4,2,0.96)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        zIndex: 999,
        color: '#c8b090', fontFamily: 'monospace',
        textAlign: 'center', padding: 24,
      }}>
        <div style={{ fontSize: 52, marginBottom: 16 }}>↻</div>
        <div style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 8 }}>{t('Vire o celular')}</div>
        <div style={{ fontSize: 14, opacity: 0.65 }}>{t('O jogo funciona na horizontal')}</div>
      </div>
    );
  }

  const BASE = palitoActive || fase4Active ? 104 : 118;
  const KNOB = palitoActive || fase4Active ? 40 : 44;
  const AIM_BASE = 92;
  const AIM_KNOB = 38;
  const aimMaxDist = AIM_BASE / 2 - AIM_KNOB / 2;
  const maxDist = BASE / 2 - KNOB / 2;
  const THRESH = 0.32;
  // Direcional de andar MAGNÉTICO (Cris, 2026-12-27): trava nas
  // direções retas com tolerância angular — diagonal só quando o
  // dedo está de verdade perto dos 45°, como num controle físico.
  // JOY_DIAG_HALF_DEG = meia-largura do setor diagonal: com 13, a
  // diagonal só dispara a 45°±13° e cada direção reta segura
  // ±32° em volta dela (abaixar desviando até 32° p/ o lado segue
  // só abaixar, sem rolar). Um número só p/ calibrar a sensação:
  // maior = diagonal mais fácil; menor = mais rígido.
  const JOY_DIAG_HALF_DEG = 13;

  const releaseJoystick = () => {
    joystickPointer.current = null;
    joyDirRef.current = { x: 0, y: 0 };
    setKnob({ x: 0, y: 0 });
    keysRef.current.left = false;
    keysRef.current.right = false;
    keysRef.current.up = false;
    keysRef.current.down = false;
  };

  // Posição do dedo -> teclas. Chamado no pointerdown E no move:
  // encostar já na diagonal e segurar parado tem que gerar a
  // direção na hora, sem precisar arrastar (2026-12-22).
  const applyJoystick = (e: { clientX: number; clientY: number }) => {
    const rect = joystickRef.current!.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const dist = Math.sqrt(dx * dx + dy * dy);
    const clamped = Math.min(dist, maxDist);
    const angle = Math.atan2(dy, dx);
    // Setor magnético: ângulo dobrado p/ o primeiro quadrante
    // (0° = reta horizontal, 90° = reta vertical). Perto de 45°
    // (dentro de JOY_DIAG_HALF_DEG) é diagonal; fora, só a reta
    // mais próxima. Abaixo da zona morta, neutro.
    let dir = { x: 0, y: 0 };
    if (dist / maxDist > THRESH) {
      const sx = dx > 0 ? 1 : -1;
      const sy = dy > 0 ? 1 : -1;
      const deg = Math.abs(Math.atan2(Math.abs(dy), Math.abs(dx)) * 180 / Math.PI);
      if (Math.abs(deg - 45) < JOY_DIAG_HALF_DEG) dir = { x: sx, y: sy };
      else if (deg < 45) dir = { x: sx, y: 0 };
      else dir = { x: 0, y: sy };
    }
    // Knob desenhado no ângulo travado: o dedo sente/vê o ímã.
    const snapAngle = dir.x === 0 && dir.y === 0 ? angle : Math.atan2(dir.y, dir.x);
    setKnob({ x: clamped * Math.cos(snapAngle), y: clamped * Math.sin(snapAngle) });
    keysRef.current.left  = dir.x < 0;
    keysRef.current.right = dir.x > 0;
    keysRef.current.up    = dir.y < 0;
    keysRef.current.down  = dir.y > 0;
    const prev = joyDirRef.current;
    joyDirRef.current = dir;
    const ph = phaseRef.current;
    if (ph === 'menu' || ph === 'paused' || ph === 'fase2' || ph === 'fase4') {
      if (dir.y < 0 && prev.y >= 0) navUpRef.current = true;
      if (dir.y > 0 && prev.y <= 0) navDownRef.current = true;
      if (dir.x < 0 && prev.x >= 0) navLeftRef.current = true;
      if (dir.x > 0 && prev.x <= 0) navRightRef.current = true;
    }
  };

  // Idem no direcional de mira do Palito: encostar já apontando
  // mira na hora, sem precisar arrastar.
  const applyAimJoystick = (e: { clientX: number; clientY: number }) => {
    const rect = aimJoystickRef.current!.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, aimMaxDist);
    const angle = Math.atan2(dy, dx);
    setAimKnob({ x: clamped * Math.cos(angle), y: clamped * Math.sin(angle) });
    const mag = Math.min(1, dist / aimMaxDist);
    touchAimRef.current.x = Math.cos(angle) * mag;
    touchAimRef.current.y = Math.sin(angle) * mag;
    touchAimRef.current.active = true;
  };

  return (
    <>
      {/* Faixas laterais do "mini game" — fora da tela do jogo */}
      <div style={{
        position: 'fixed', left: 0, top: 0, bottom: 0, width: TOUCH_LEFT_W,
        background: 'linear-gradient(90deg, #14100c, #1d1712)',
        borderRight: '1px solid rgba(200,160,75,0.25)', zIndex: 150,
      }} />
      <div style={{
        position: 'fixed', right: 0, top: 0, bottom: 0, width: TOUCH_RIGHT_W,
        background: 'linear-gradient(270deg, #14100c, #1d1712)',
        borderLeft: '1px solid rgba(200,160,75,0.25)', zIndex: 150,
      }} />
      {/* ── Virtual Joystick ── */}
      <div
        ref={joystickRef}
        style={{
          position: 'fixed',
          bottom: palitoActive || fase4Active ? '6vh' : '16vh',
          left: (TOUCH_LEFT_W - BASE) / 2,
          width: BASE, height: BASE,
          borderRadius: '50%',
          background: 'rgba(18,13,8,0.68)',
          border: '2px solid rgba(160,120,55,0.45)',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          zIndex: 200,
          WebkitTapHighlightColor: 'transparent',
        }}
        onPointerDown={(e) => {
          e.preventDefault();
          if (joystickPointer.current !== null) return; // 2º dedo não rouba
          e.currentTarget.setPointerCapture(e.pointerId);
          joystickPointer.current = e.pointerId;
          applyJoystick(e);
        }}
        onPointerMove={(e) => {
          if (joystickPointer.current !== e.pointerId) return;
          e.preventDefault();
          applyJoystick(e);
        }}
        onPointerUp={(e) => { if (joystickPointer.current === e.pointerId) releaseJoystick(); }}
        onPointerCancel={(e) => { if (joystickPointer.current === e.pointerId) releaseJoystick(); }}
      >
        {/* Guias cruzadas */}
        <div style={{ position: 'absolute', left: BASE/2-1, top: 10, width: 2, height: BASE-20, background: 'rgba(160,120,55,0.18)', borderRadius: 1 }} />
        <div style={{ position: 'absolute', top: BASE/2-1, left: 10, height: 2, width: BASE-20, background: 'rgba(160,120,55,0.18)', borderRadius: 1 }} />
        {/* Knob */}
        <div style={{
          position: 'absolute',
          left: BASE/2 - KNOB/2 + knob.x,
          top:  BASE/2 - KNOB/2 + knob.y,
          width: KNOB, height: KNOB,
          borderRadius: '50%',
          background: 'rgba(200,160,75,0.88)',
          border: '2px solid rgba(240,200,110,0.75)',
          boxShadow: '0 0 10px rgba(200,150,60,0.35)',
          transition: joystickPointer.current === null ? 'left 0.09s ease, top 0.09s ease' : 'none',
          pointerEvents: 'none',
        }} />
      </div>

      {/* ── Direcional da MIRA — lado DIREITO, EMBAIXO, alinhado
          com o direcional de andar (Cris, 2026-12-27, 2ª rodada:
          analógico direito na mesma altura do esquerdo; o TROCAR
          subiu p/ o lugar onde ela estava, em cima). Fase 3
          inteira: Palito mira o rifle, Jay mira a faca — e a mira
          da faca FICA onde foi posta ao soltar, como a do Palito.
          Ângulo LIVRE de propósito (sem o ímã do direcional de
          andar): o Palito precisa de mira fina. ATIRAR atira,
          FACA arremessa. Multitouch: ponteiro próprio. */}
      {palitoActive && (
      <div
        ref={aimJoystickRef}
        aria-label={t('MIRA')}
        style={{
          position: 'fixed',
          bottom: 'calc(6vh + 6px)', // centro alinhado c/ o direcional de andar
          right: (TOUCH_RIGHT_W - AIM_BASE) / 2,
          width: AIM_BASE, height: AIM_BASE,
          borderRadius: '50%',
          background: 'rgba(40,14,10,0.72)',
          border: '2px solid rgba(255,150,90,0.65)',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          zIndex: 200,
          WebkitTapHighlightColor: 'transparent',
        }}
        onPointerDown={(e) => {
          e.preventDefault();
          if (aimJoystickPointer.current !== null) return; // 2º dedo não rouba
          e.currentTarget.setPointerCapture(e.pointerId);
          aimJoystickPointer.current = e.pointerId;
          applyAimJoystick(e);
        }}
        onPointerMove={(e) => {
          if (aimJoystickPointer.current !== e.pointerId) return;
          e.preventDefault();
          applyAimJoystick(e);
        }}
        onPointerUp={(e) => {
          if (aimJoystickPointer.current !== e.pointerId) return;
          aimJoystickPointer.current = null;
          touchAimRef.current.active = false; // mantém a última direção
          setAimKnob({ x: 0, y: 0 });
        }}
        onPointerCancel={(e) => {
          if (aimJoystickPointer.current !== e.pointerId) return;
          aimJoystickPointer.current = null;
          touchAimRef.current.active = false;
          setAimKnob({ x: 0, y: 0 });
        }}
      >
        <div style={{ position: 'absolute', left: AIM_BASE/2-1, top: 8, width: 2, height: AIM_BASE-16, background: 'rgba(255,150,90,0.20)', borderRadius: 1 }} />
        <div style={{ position: 'absolute', top: AIM_BASE/2-1, left: 8, height: 2, width: AIM_BASE-16, background: 'rgba(255,150,90,0.20)', borderRadius: 1 }} />
        <div style={{
          position: 'absolute',
          left: AIM_BASE/2 - AIM_KNOB/2 + aimKnob.x,
          top: AIM_BASE/2 - AIM_KNOB/2 + aimKnob.y,
          width: AIM_KNOB, height: AIM_KNOB,
          borderRadius: '50%',
          background: 'rgba(255,150,90,0.90)',
          border: '2px solid rgba(255,210,170,0.85)',
          boxShadow: '0 0 10px rgba(255,140,70,0.40)',
          transition: aimJoystickPointer.current === null ? 'left 0.09s ease, top 0.09s ease' : 'none',
          pointerEvents: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#3a1408', fontSize: 9, fontFamily: 'monospace', fontWeight: 'bold',
        }}>{t('MIRA')}</div>
      </div>
      )}

      {/* ── Botão TROCAR (Fase 3: Jay ⇄ Palito) — no tiroteio fica
          na DIREITA, em cima, onde a MIRA analógica estava antes
          de descer (Cris, 2026-12-27). Fora do tiroteio (caixas
          de contexto) fica onde sempre esteve. ── */}
      {phase === 'fase3' && (
      <div
        style={{
          position: 'fixed',
          ...(palitoActive
            ? { bottom: 'calc(6vh + 200px)', right: (TOUCH_RIGHT_W - 72) / 2 }
            : { bottom: 'calc(16vh + 176px)', right: (TOUCH_RIGHT_W - 72) / 2 }),
          width: 72, height: 72,
          borderRadius: '50%',
          background: 'rgba(80,55,18,0.85)',
          border: '2px solid rgba(200,160,75,0.75)',
          color: '#f0d9a0',
          fontSize: 12,
          fontFamily: 'monospace',
          fontWeight: 'bold',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 200,
          cursor: 'pointer',
          WebkitTapHighlightColor: 'transparent',
        }}
        onPointerDown={(e) => {
          e.preventDefault();
          swapJustPressed.current = true;
        }}
       >{t('TROCAR')}</div>
      )}

      {/* ── Botão FACA (Fase 3, Jay ativa) — rodízio do Cris
          (2026-12-27): 'aonde tá o pulo vai ser a faca' — esquerda,
          acima do direcional de andar, no espaço reservado que o
          Palito usa p/ o 2º ATIRAR (trocar de herói não desloca
          nada). ── */}
      {phase === 'fase3' && jayActive && (
      <div
        style={{
          position: 'fixed',
          bottom: 'calc(6vh + 116px)',
          left: (TOUCH_LEFT_W - 72) / 2,
          width: 72, height: 72,
          borderRadius: '50%',
          background: 'rgba(30,48,72,0.88)',
          border: '2px solid rgba(170,205,240,0.8)',
          color: '#dcecf8',
          fontSize: 12,
          fontFamily: 'monospace',
          fontWeight: 'bold',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 200,
          cursor: 'pointer',
          WebkitTapHighlightColor: 'transparent',
        }}
        onPointerDown={(e) => {
          e.preventDefault();
          knifeJustPressed.current = true;
        }}
       >{t('FACA')}</div>
      )}

      {/* ── Botão PAUSA/VOLTAR — no tiroteio, esquerda em cima,
          72px espelhando o TROCAR (Cris, 2026-12-27: a coluna da
          esquerda estava assimétrica — vãos de borda 4px embaixo e
          24px em cima; agora as fileiras têm centros em 6vh+52 /
          +152 / +236 nas duas colunas e a esquerda fica com vãos
          de 12px e 12px). Fora do tiroteio, como sempre. ── */}
      {(!inMenu || submenuOpen) && (
      <div
        style={{
          position: 'fixed',
          ...(palitoActive || fase4Active
            ? { bottom: 'calc(6vh + 200px)', left: (TOUCH_LEFT_W - 72) / 2 }
            : {
                bottom: phase === 'fase3' ? 'calc(16vh + 256px)' : 'calc(16vh + 106px)',
                right: (TOUCH_RIGHT_W - 64) / 2,
              }),
          width: palitoActive || fase4Active ? 72 : 64, height: palitoActive || fase4Active ? 72 : 64,
          borderRadius: '50%',
          background: 'rgba(18,35,80,0.80)',
          border: '2px solid rgba(70,110,210,0.65)',
          color: '#90aee0',
          fontSize: 20,
          fontFamily: 'monospace',
          fontWeight: 'bold',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 200,
          cursor: 'pointer',
          WebkitTapHighlightColor: 'transparent',
        }}
        onPointerDown={(e) => {
          e.preventDefault();
          onPausePress();
        }}
      >{(submenuOpen || phase === 'training') ? (
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ display: 'block' }}>
          <path d="M20 12H5M11 5l-7 7 7 7" stroke="#cfe4ff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ display: 'block' }}>
          <rect x="5" y="4" width="5" height="16" rx="1.5" fill="#cfe4ff" />
          <rect x="14" y="4" width="5" height="16" rx="1.5" fill="#cfe4ff" />
        </svg>
      )}</div>
      )}

      {/* ── Botão ATIRAR (Fase 3: C) — rodízio do Cris
          (2026-12-27): com a Jay, 'aonde tá a faca vai ser o tiro'
          (ao lado do meio da direita, onde a FACA ficava); com a
          Jay ele é menor (60px, Cris 2026-12-27: 'experimente por
          o botão de tiro e pulo menor pra não vazar na tela') e
          cabe inteiro na faixa direita, sem invadir o jogo, ao
          lado do PULAR também de 60px; com o Palito segue no meio
          da direita, entre o TROCAR e a MIRA. Fora do tiroteio,
          onde sempre esteve. ── */}
      {(phase === 'fase3' || (phase === 'fase4' && fase4Shoot)) && (
      <div
        style={{
          position: 'fixed',
          ...(jayActive
            ? { bottom: 'calc(6vh + 122px)', right: 68, width: 60, height: 60 }
            : { bottom: palitoActive || fase4Active ? 'calc(6vh + 116px)' : 'calc(16vh + 96px)', right: (TOUCH_RIGHT_W - 72) / 2, width: 72, height: 72 }),
          borderRadius: '50%',
          background: 'rgba(120,40,25,0.88)',
          border: '2px solid rgba(255,150,90,0.8)',
          color: '#ffd9b0',
          fontSize: 12,
          fontFamily: 'monospace',
          fontWeight: 'bold',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 200,
          cursor: 'pointer',
          WebkitTapHighlightColor: 'transparent',
        }}
        onPointerDown={(e) => {
          e.preventDefault();
          if (shootPointer.current !== null) return; // 2º dedo não rouba
          e.currentTarget.setPointerCapture(e.pointerId);
          shootPointer.current = e.pointerId;
          keysRef.current.c = true;
        }}
        onPointerUp={(e) => {
          e.preventDefault();
          if (shootPointer.current !== e.pointerId) return;
          shootPointer.current = null;
          if (shootPointer2.current === null) keysRef.current.c = false;
        }}
        onPointerCancel={(e) => {
          e.preventDefault();
          if (shootPointer.current !== e.pointerId) return;
          shootPointer.current = null;
          if (shootPointer2.current === null) keysRef.current.c = false;
        }}
       >{t('ATIRAR')}</div>
      )}

      {/* ── 2º botão ATIRAR do Palito — esquerda, acima do
          direcional de andar, no espaço reservado do PULAR da Jay
          (Cris, 2026-12-27: um ATIRAR de cada lado, p/ atirar com
          qualquer dedão enquanto mira no analógico direito).
          Mesmo tiro do ATIRAR da direita; soltar um não solta o
          gatilho se o outro segue segurado. ── */}
      {phase === 'fase3' && palitoHero && (
      <div
        style={{
          position: 'fixed',
          bottom: 'calc(6vh + 116px)',
          left: (TOUCH_LEFT_W - 72) / 2,
          width: 72, height: 72,
          borderRadius: '50%',
          background: 'rgba(120,40,25,0.88)',
          border: '2px solid rgba(255,150,90,0.8)',
          color: '#ffd9b0',
          fontSize: 12,
          fontFamily: 'monospace',
          fontWeight: 'bold',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 200,
          cursor: 'pointer',
          WebkitTapHighlightColor: 'transparent',
        }}
        onPointerDown={(e) => {
          e.preventDefault();
          if (shootPointer2.current !== null) return; // 2º dedo não rouba
          e.currentTarget.setPointerCapture(e.pointerId);
          shootPointer2.current = e.pointerId;
          keysRef.current.c = true;
        }}
        onPointerUp={(e) => {
          e.preventDefault();
          if (shootPointer2.current !== e.pointerId) return;
          shootPointer2.current = null;
          if (shootPointer.current === null) keysRef.current.c = false;
        }}
        onPointerCancel={(e) => {
          e.preventDefault();
          if (shootPointer2.current !== e.pointerId) return;
          shootPointer2.current = null;
          if (shootPointer.current === null) keysRef.current.c = false;
        }}
       >{t('ATIRAR')}</div>
      )}

      {/* ── Botão PULAR — some com o Palito ativo na Fase 3 (ele
          não pula: rifle pesa; no lugar dele entra o 2º ATIRAR).
          Jay no tiroteio: meio da direita, onde o ATIRAR ficava
          (rodízio do Cris, 2026-12-27: 'aonde tá o tiro vai ser
          o pulo') — mesmo lugar do ATIRAR do Palito, trocar de
          herói não desloca nada. Fora do tiroteio: como sempre. ── */}
      {!(phase === 'fase3' && palitoHero) && phase !== 'fase4' && (
      <div
        style={{
          position: 'fixed',
          ...(palitoActive
            ? { bottom: 'calc(6vh + 122px)', right: 4, width: 60, height: 60 }
            : { bottom: '16vh', right: (TOUCH_RIGHT_W - 88) / 2, width: 88, height: 88 }),
          borderRadius: '50%',
          background: 'rgba(18,35,80,0.80)',
          border: '2px solid rgba(70,110,210,0.65)',
          color: '#90aee0',
          fontSize: phase === 'playing' || phase === 'training' || phase === 'editor' || phase === 'fase2' || phase === 'fase3' ? 13 : 10,
          fontFamily: 'monospace',
          fontWeight: 'bold',
          letterSpacing: phase === 'playing' || phase === 'training' || phase === 'editor' || phase === 'fase2' ? 1 : 0,
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 200,
          cursor: 'pointer',
          WebkitTapHighlightColor: 'transparent',
        }}
        onPointerDown={(e) => {
          e.preventDefault();
          if (jumpPointer.current !== null) return; // 2º dedo não rouba
          e.currentTarget.setPointerCapture(e.pointerId);
          jumpPointer.current = e.pointerId;
          keysRef.current.space = true;
          spaceJustPressed.current = true;
        }}
        onPointerUp={(e) => {
          e.preventDefault();
          if (jumpPointer.current !== e.pointerId) return;
          jumpPointer.current = null;
          keysRef.current.space = false;
        }}
        onPointerCancel={(e) => {
          e.preventDefault();
          if (jumpPointer.current !== e.pointerId) return;
          jumpPointer.current = null;
          keysRef.current.space = false;
        }}
      >{phase === 'fase3' || phase === 'playing' || phase === 'training' || phase === 'editor' || phase === 'fase2' ? 'PULAR' : 'SELECIONAR'}</div>
      )}
    </>
  );
}
