import { describe, it, expect } from 'vitest';
import { ageAt, validParentalPin, remainingAccountTrial, paidAccessActive } from './accountRules';
describe('Account rules',()=>{
 const now=new Date('2026-12-01T12:00:00Z');
 it('requires age 12 at the birthday boundary',()=>{expect(ageAt('2014-12-01',now)).toBe(12);expect(ageAt('2014-12-02',now)).toBe(11);});
 it('classifies adulthood starting at 18',()=>{expect(ageAt('2008-12-01',now)).toBe(18);expect(ageAt('2008-12-02',now)).toBe(17);});
 it('requires exactly four numeric PIN digits',()=>{expect(validParentalPin('0123')).toBe(true);expect(validParentalPin('123')).toBe(false);expect(validParentalPin('12345')).toBe(false);expect(validParentalPin('12a4')).toBe(false);});
 it('grants exactly 15 minutes and stops at expiry',()=>{expect(remainingAccountTrial('2026-12-01T12:15:00Z',now.getTime())).toBe(900);expect(remainingAccountTrial('2026-12-01T12:00:00Z',now.getTime())).toBe(0);});
 it('locks at the paid expiration even when status remains active',()=>{expect(paidAccessActive('active','2026-12-01T12:00:00Z',now.getTime())).toBe(false);expect(paidAccessActive('inactive','2026-12-31T12:00:00Z',now.getTime())).toBe(false);expect(paidAccessActive('active','2026-12-31T12:00:00Z',now.getTime())).toBe(true);});
});
