import {describe,it,expect} from 'vitest';
import {parseTour,STORY_STEPS} from '@/components/desk/tour';
describe('tours',()=>{
  it('reads the stored tour and step, old numbers included',()=>{
    expect(parseTour('story:3')).toEqual({name:'story',step:3});
    expect(parseTour('2')).toEqual({name:'tour',step:2});
    expect(parseTour('story:99')).toEqual({name:'story',step:0});
    expect(parseTour(null)).toEqual({name:'tour',step:0});
  });
  it('the story has five steps',()=>{expect(STORY_STEPS).toHaveLength(5);});
});
