import { describe, it, expect } from "vitest";
import { walkingMinutes, formatDuration } from "./duration";

describe("walkingMinutes", () => {
  describe("grundtempo", () => {
    it("räknar 15 minuter per kilometer för en lätt guide", () => {
      expect(walkingMinutes(10, "lätt")).toBe(150);
    });

    it("ger en kvart för en lätt guide på 1 km", () => {
      expect(walkingMinutes(1, "lätt")).toBe(15);
    });

    it("ger ingen gångtid för en guide på 0 km", () => {
      expect(walkingMinutes(0, "lätt")).toBe(0);
    });
  });

  describe("svårighetsgrad", () => {
    it("ger en medelguide 1,25 gånger tiden", () => {
      expect(walkingMinutes(12, "medel")).toBe(225);
    });

    it("ger en svår guide 1,5 gånger tiden", () => {
      expect(walkingMinutes(10, "svår")).toBe(225);
    });

    it("räknar en guide utan svårighetsgrad som lätt", () => {
      expect(walkingMinutes(10, "")).toBe(150);
    });

    it("räknar en okänd svårighetsgrad som lätt", () => {
      expect(walkingMinutes(10, "extrem")).toBe(150);
    });
  });

  describe("rast", () => {
    it("lägger till 30 minuters rast för en guide på exakt 15 km", () => {
      expect(walkingMinutes(15, "lätt")).toBe(255);
    });

    it("lägger till 30 minuters rast för en guide längre än 15 km", () => {
      expect(walkingMinutes(20, "svår")).toBe(480);
    });

    it("lägger inte till rast för en guide strax under 15 km", () => {
      expect(walkingMinutes(14.9, "lätt")).toBe(225);
    });

    it("lägger till rasten efter att svårighetsgraden räknats in", () => {
      // 16 × 15 × 1,25 = 300, plus rast 30 = 330
      expect(walkingMinutes(16, "medel")).toBe(330);
    });
  });

  describe("avrundning", () => {
    it("avrundar uppåt till närmaste kvart även när det bara är lite över", () => {
      // 0,1 × 15 = 1,5 min
      expect(walkingMinutes(0.1, "lätt")).toBe(15);
    });

    it("avrundar uppåt när tiden ligger strax över en hel kvart", () => {
      // 8,1 × 15 ≈ 121,5 min
      expect(walkingMinutes(8.1, "lätt")).toBe(135);
    });

    it("avrundar uppåt när tiden ligger närmare den lägre kvarten", () => {
      // 9,7 × 15 × 1,25 = 181,875 min: närmaste kvart vore 180, uppåt är 195
      expect(walkingMinutes(9.7, "medel")).toBe(195);
    });
  });

  describe("exemplen i specifikationen", () => {
    it("ger 10 km lätt 150 minuter", () => {
      expect(walkingMinutes(10, "lätt")).toBe(150);
    });

    it("ger 7 km medel 135 minuter", () => {
      expect(walkingMinutes(7, "medel")).toBe(135);
    });

    it("ger 9 km medel 180 minuter", () => {
      expect(walkingMinutes(9, "medel")).toBe(180);
    });

    it("ger 15 km lätt 255 minuter", () => {
      expect(walkingMinutes(15, "lätt")).toBe(255);
    });

    it("ger 20 km svår 480 minuter", () => {
      expect(walkingMinutes(20, "svår")).toBe(480);
    });
  });
});

describe("formatDuration", () => {
  it("visar timmar och minuter", () => {
    expect(formatDuration(150)).toBe("2 h 30 min");
  });

  it("visar bara timmar när det inte finns några minuter över", () => {
    expect(formatDuration(180)).toBe("3 h");
  });

  it("visar bara minuter när tiden är under en timme", () => {
    expect(formatDuration(45)).toBe("45 min");
  });

  it("visar exakt en timme som en timme", () => {
    expect(formatDuration(60)).toBe("1 h");
  });
});

describe("gångtiden som den står på guiden", () => {
  it("visar 10 km lätt som 2 h 30 min", () => {
    expect(formatDuration(walkingMinutes(10, "lätt"))).toBe("2 h 30 min");
  });

  it("visar 7 km medel som 2 h 15 min", () => {
    expect(formatDuration(walkingMinutes(7, "medel"))).toBe("2 h 15 min");
  });

  it("visar 9 km medel som 3 h", () => {
    expect(formatDuration(walkingMinutes(9, "medel"))).toBe("3 h");
  });

  it("visar 15 km lätt som 4 h 15 min", () => {
    expect(formatDuration(walkingMinutes(15, "lätt"))).toBe("4 h 15 min");
  });

  it("visar 20 km svår som 8 h", () => {
    expect(formatDuration(walkingMinutes(20, "svår"))).toBe("8 h");
  });

  it("visar en tur på 2 timmar och lite till som 2 h 15 min", () => {
    expect(formatDuration(walkingMinutes(8.1, "lätt"))).toBe("2 h 15 min");
  });
});
