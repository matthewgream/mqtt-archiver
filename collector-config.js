// -----------------------------------------------------------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------------------------------------------------------

function initialise(_options) {
    const conf = {
        STORAGE: '/opt/storage/weather',
    };
    const config = {
        mqtt: {
            servers: [
                // vader's topics all come over workshop's bridges (mosquitto's hostmon-bridge.conf), so they're taken from localhost:
                // snapshots/# (the wide camera's stills), and since 2026-11-28 weather/#, sensors/# (radiation) - read from vader directly
                // before. Not server/# (mainview's and the weather archive's server's own state: of no real meaning; the watchdog
                // watches them), from 2026-11-30. Every host's system/# too: read from vader, adsb and badtuna directly as well, each
                // of their messages was archived twice (from August 2026 to 2026-11-28)
                // the LAN scan (devices scanner) is system/devices/scan, under system/#, since 2026-11-28 (devices/scan before)
                // p1meter: the house's electricity meter (p1metertomqtt, /opt/p1metertomqtt), evoair: the ventilation unit
                // (evoaira100sg3tomqtt, /opt/evoaira100sg3tomqtt) - sensors/p1meter and sensors/evoair until 2026-11-28; sensors/# is
                // vader's (radiation), over workshop's bridge
                // thermia/#: the Thermia's values (thermia/values: thermia-log, /opt/thermia)
                // droplet-185C/: the water flow meter's state (volume, flow) and leak, on change - not its health, 'online' every second
                // plejd/#: the lighting - each device's state (retained), events, requests, the site (plejdtomqtt, /opt/plejdtomqtt)
                // zigbee/+: the Zigbee devices' own topics (zigbee2mqtt, its base_topic zigbee - zigbee2mqtt/ until 2026-11-28; Förråd:
                // temperature/humidity, smoke and heat detectors) - not bridge/... or .../availability
                // yale/#: the front door lock - its state (retained), events, requests (yaletomqtt, /opt/yaletomqtt)
                // fjaraskupan/#: the cooker hood - its state and status (retained), events, requests (fjaraskupantomqtt, on huuscon)
                // lgthinq/#: the fridge and freezer - their state (retained), changes, alerts, requests (lgthinqtomqtt, /opt/lgthinqtomqtt)
                // smarthq/#: the dish drawers - their state (retained), changes, requests (smarthqtomqtt, /opt/smarthqtomqtt)
                // badtuna/#: the hot tub - its state (retained, plain text per field), the settings asked of it (display-mqtt on badtuna,
                // /opt/badtuna/src/display-mqtt), over workshop's bridge
                // adsb/#: the aircraft (tracking-adsb on adsb: the monitor's alerts, the analyser), over workshop's bridge since 2026-11-30
                // (read from adsb directly before, with its server/# - it has none)
                // caleon/#, thermia/caleon/#: the heating - the Caleon's decoded CAN (caleon2mqtt) and thermia-caleon's state, over
                // workshop's bridge since 2026-11-30 (read from caleon-canbus directly before). So the archive reads workshop's broker
                // alone, as the house console will
                // bastu/#: the sauna - its state as bastu's server has it (bastu/state, retained, on change), over workshop's bridge
                // since 2026-11-30 (not the raw rs485/# and shelly/#)
                // vader/vars: vader's mainview /vars (the stations, radiation, its interpretation, the aviation weather), as the
                // house console reads it - retained, on change (looked at every 30 s): published by mainview itself, over
                // workshop's bridge (vader/#) from 2026-12-06 (httptomqtt on workshop fetched /vars before); archived from
                // 2026-11-30 (not before, by choice then)
                // camera/#: the cameras' detections (annkescan, /opt/annkescan, here on workshop) - camera/wide, whether vehicles are
                // at the wide camera, as each still comes (retained, every 30 s: also its heartbeat), and camera/detect/<YYYYMMDD>, the
                // daily report of the clips pulled from the cameras' SD cards: per camera, those with people, animals, vehicles (06:00,
                // not retained); archived from 2026-12-11
                // annke/#: the cameras' alarm (annkemqtt, /opt/annkemqtt, here on workshop) - each camera's state and sounds
                // (annke/cameras/<name>, retained), its status, the requests (a sound sounded) and their answers; from 2026-12-11
                // roomba/#: the vacuum, Hugo (roombatomqtt, /opt/roombatomqtt, here on workshop) - its state (activity, battery, bin,
                // error, mission), device (battery health, lifetime counts, Wi-Fi) and settings (schedules, rooms), all retained, on
                // change; its status, the requests and their answers; from 2026-12-24
                // tuya/#: the devices on Tuya plugs - the pole's PoE switch, the printer (tuyatomqtt, /opt/tuyatomqtt, here on
                // workshop, locally: no cloud) - each one's state, power and settings (retained, on change and hourly), its events
                // (switched, available, the answers to requests), the requests, its status; from 2026-12-26
                {
                    server: 'mqtt://localhost:1883',
                    topics: [
                        'snapshots/#',
                        'system/#',
                        'sensors/#',
                        'weather/#',
                        'p1meter/#',
                        'evoair/#',
                        'thermia/#',
                        'droplet-185C/state',
                        'droplet-185C/leak',
                        'plejd/#',
                        'zigbee/+',
                        'yale/#',
                        'fjaraskupan/#',
                        'lgthinq/#',
                        'smarthq/#',
                        'badtuna/#',
                        'adsb/#',
                        'caleon/#',
                        'huuscon/#',
                        'bastu/#',
                        'vader/vars',
                        'camera/#',
                        'annke/#',
                        'roomba/#',
                        'tuya/#',
                    ],
                },
            ],
            clientId: 'archiver-collector-' + Math.random().toString(16).slice(2, 8),
        },
        storage: {
            messages: conf.STORAGE + '/messages',
            snapshots: conf.STORAGE + '/snapshots',
            timelapse: conf.STORAGE + '/timelapse',
        },
        topics: {
            messages: [
                'weather/',
                'sensors/',
                'p1meter',
                'evoair',
                'adsb/',
                'system/',
                'caleon/',
                'thermia/',
                'droplet-185C/',
                'plejd/',
                'zigbee/',
                'yale/',
                'fjaraskupan/',
                'lgthinq/',
                'smarthq/',
                'badtuna/',
                'huuscon/',
                'bastu/',
                'vader/',
                'camera/',
                'annke/',
                'roomba/',
                'tuya/',
            ],
            snapshots: ['snapshots/'],
        },
    };
    const configList = Object.entries(conf)
        .map(([k, v]) => k.toLowerCase() + '=' + v)
        .join(', ');
    console.log(`config: loaded: ${configList}`);
    return config;
}

// -----------------------------------------------------------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------------------------------------------------------

module.exports = function (options) {
    return initialise(options);
};

// -----------------------------------------------------------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------------------------------------------------------
