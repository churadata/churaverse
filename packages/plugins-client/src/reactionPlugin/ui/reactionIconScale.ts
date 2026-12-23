/**
 * リアクション画像を収める枠(表示px)。吹き出しの内側(56x36px)に、少し余白を残して収まる大きさ。
 * リアクションごとにドットの細かさが違う(16〜42ドット)ので、画像の実寸ではなく
 * この枠に収まるよう個別に倍率を決め、見た目の大きさをそろえる。
 * ゲーム内の吹き出しとパレットで共通
 */
const REACTION_ICON_BOX = { width: 34, height: 32 } as const

/** 枠に収まる倍率が、整数倍よりこの値までしか大きくない場合は、整数倍に切り下げる(ドットを崩さないため) */
const INTEGER_SCALE_SNAP_MARGIN = 0.15

/**
 * 画像(実寸 width x height)が枠に収まる最大の倍率。等倍に近い大きさ(枠いっぱいに描いたドット絵)は、整数倍にそろえる
 */
export function calcReactionIconScale(width: number, height: number): number {
  const fitScale = Math.min(REACTION_ICON_BOX.width / width, REACTION_ICON_BOX.height / height)
  const integerScale = Math.floor(fitScale)
  return integerScale >= 1 && fitScale - integerScale < INTEGER_SCALE_SNAP_MARGIN ? integerScale : fitScale
}
