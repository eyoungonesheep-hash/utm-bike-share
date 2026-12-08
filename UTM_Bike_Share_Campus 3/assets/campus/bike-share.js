(() => {
  const pickup = { id: 'nearby-hub', name: 'Nearby residential hub', position: [118, 449], action: 'Borrow a bike' };
  const dropoff = { id: 'utm-hub', name: 'UTM campus hub', position: [443, 306], action: 'Return bike' };
  const stations = [pickup, dropoff];
  const start = [109, 454];
  const range = 21;

  class BikeShareRide {
    constructor() { this.reset(); }

    reset() {
      this.bikes = 3;
      this.docks = 2;
      this.riding = false;
      this.returned = 0;
    }

    availability(station) {
      return station === pickup
        ? `${this.bikes} ${this.bikes === 1 ? 'bike' : 'bikes'} available`
        : `${this.docks} open return ${this.docks === 1 ? 'dock' : 'docks'}`;
    }

    interact(station) {
      if (station === pickup) {
        if (this.riding) return 'Return your current bike at the UTM campus hub.';
        if (!this.bikes) return 'No bikes are available.';
        if (!this.docks) return 'The UTM return docks are full. Reset the demo from the map to try again.';
        this.bikes--;
        this.riding = true;
        return 'Bike borrowed. Return it at the UTM campus hub.';
      }
      if (!this.riding) return 'Borrow a bike at the nearby residential hub first.';
      if (!this.docks) return 'There are no open docks at this station.';
      this.docks--;
      this.returned++;
      this.riding = false;
      return 'Bike returned. You are back on foot.';
    }
  }

  window.UTMBikeShare = { BikeShareRide, stations, pickup, dropoff, start, range };
})();
