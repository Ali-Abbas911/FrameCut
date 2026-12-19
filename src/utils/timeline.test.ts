import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCENES,
  clampTime,
  formatTimecode,
  frameToTime,
  getAttentionTitleState,
  getDailyViewsState,
  getSceneAtTime,
  getShortFormState,
  getSplitHookState,
  timeToFrame,
} from './timeline';

test('scenes cover full 330-frame timeline without gaps or overlaps', () => {
  assert.equal(SCENES.length, 5);
  assert.equal(SCENES[0].startFrame, 0);
  for (let i = 1; i < SCENES.length; i++) {
    assert.equal(SCENES[i].startFrame, SCENES[i - 1].endFrame);
  }
  assert.equal(SCENES[SCENES.length - 1].endFrame, 330);
});

test('time/frame conversions and timecode formatting stay accurate at 30fps', () => {
  assert.equal(timeToFrame(0), 0);
  assert.equal(timeToFrame(1.5334), 46);
  assert.equal(timeToFrame(3.9), 117);
  assert.equal(timeToFrame(8.5), 255);
  assert.equal(timeToFrame(10.3667), 311);
  assert.equal(timeToFrame(99), 329);
  assert.equal(clampTime(-5), 0);
  assert.equal(formatTimecode(0), '00:00:00');
  assert.equal(formatTimecode(frameToTime(46)), '00:01:16');
  assert.equal(formatTimecode(7.8), '00:07:24');
});

test('scene lookup maps exact measured cut points', () => {
  assert.equal(getSceneAtTime(0.5).id, 'split-hook');
  assert.equal(getSceneAtTime(frameToTime(45)).id, 'split-hook');
  assert.equal(getSceneAtTime(frameToTime(46)).id, 'attention-title');
  assert.equal(getSceneAtTime(frameToTime(117)).id, 'daily-views');
  assert.equal(getSceneAtTime(frameToTime(255)).id, 'short-form');
  assert.equal(getSceneAtTime(frameToTime(311)).id, 'film-gate');
});

test('split hook envelope triggers whip blur, block cursor, and film burns', () => {
  const start = getSplitHookState(0);
  assert.equal(start.everText, 'EVER');
  assert.equal(start.whipBlurPx, 0);
  assert.equal(start.burnPhase, 'none');

  const whip = getSplitHookState(frameToTime(11));
  assert.ok(whip.whipBlurPx > 10);
  assert.equal(whip.showAttention, true);

  const sweep = getSplitHookState(frameToTime(30));
  assert.equal(sweep.showVideosScript, true);
  assert.equal(sweep.showBlockCursor, true);
  assert.ok(sweep.cursorProgress > 0.4 && sweep.cursorProgress < 0.7);

  assert.equal(getSplitHookState(frameToTime(37)).burnPhase, 'yellow');
  assert.equal(getSplitHookState(frameToTime(41)).burnPhase, 'orange');
});

test('attention title reproduces exact underscore blink and period typing frames', () => {
  assert.equal(getAttentionTitleState(frameToTime(50)).showDot, false);
  assert.equal(getAttentionTitleState(frameToTime(50)).showCursor, false);

  assert.equal(getAttentionTitleState(frameToTime(66)).showCursor, true);
  assert.equal(getAttentionTitleState(frameToTime(66)).showDot, false);

  assert.equal(getAttentionTitleState(frameToTime(75)).showDot, true);
  assert.equal(getAttentionTitleState(frameToTime(75)).showCursor, true);

  assert.equal(getAttentionTitleState(frameToTime(82)).showDot, true);
  assert.equal(getAttentionTitleState(frameToTime(82)).showCursor, false);
});

test('daily views staggers 1B, 50B text before icon, and 200B accurately', () => {
  const s1 = getDailyViewsState(frameToTime(120));
  assert.equal(s1.row1Visible, true);
  assert.equal(s1.row2TextVisible, false);
  assert.equal(s1.row3Visible, false);

  const s2a = getDailyViewsState(frameToTime(147));
  assert.equal(s2a.row2TextVisible, true);
  assert.equal(s2a.row2IconVisible, false);

  const s2b = getDailyViewsState(frameToTime(150));
  assert.equal(s2b.row2TextVisible, true);
  assert.equal(s2b.row2IconVisible, true);

  const s3 = getDailyViewsState(frameToTime(205));
  assert.equal(s3.row3Visible, true);
});

test('short form content blinks out for exactly 1 frame at f=310 leaving 2023', () => {
  const normal = getShortFormState(frameToTime(280));
  assert.equal(normal.showHeadline, true);
  assert.equal(normal.showTag, true);
  assert.equal(normal.showYear, true);

  const blink = getShortFormState(frameToTime(310));
  assert.equal(blink.showHeadline, false);
  assert.equal(blink.showTag, false);
  assert.equal(blink.showYear, true);
});
