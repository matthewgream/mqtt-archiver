// -----------------------------------------------------------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------------------------------------------------------

const mqtt = require('mqtt');

let config = {};

// retained: the broker's retained copy, handed to us at our (re)subscription - not news (a live message comes with the flag
// clear, however it was published)
function mqttReceive(server, receiver, topic, message, packet) {
    try {
        receiver(topic, message, { retained: Boolean(packet?.retain) });
    } catch (e) {
        console.error(`mqtt: [${server.server}] receiver on '${topic}', error (exception):`, e);
    }
}

function mqttSubscribe(server) {
    server.topics.forEach((topic) =>
        server.client.subscribe(topic, (err) => {
            if (err) console.error(`mqtt: [${server.server}] subscribe to '${topic}', error:`, err);
            else console.log(`mqtt: [${server.server}] subscribe to '${topic}', succeeded`);
        })
    );
}

function mqttBegin(receiver) {
    const { clientId, servers } = config;
    servers.forEach((server) => {
        const options = { clientId };
        if (server.username) options.username = server.username;
        if (server.password) options.password = server.password;

        console.log(`mqtt: [${server.server}] connecting`);
        server.client = mqtt.connect(server.server, options);

        if (server.client) {
            server.client.on('connect', () => {
                console.log(`mqtt: [${server.server}] connected`);
                mqttSubscribe(server);
            });
            if (receiver) server.client.on('message', (topic, message, packet) => mqttReceive(server, receiver, topic, message, packet));
            server.client.on('error', (error) => console.error(`mqtt: [${server.server}] error:`, error));
            server.client.on('offline', () => console.warn(`mqtt: [${server.server}] offline`));
            server.client.on('reconnect', () => console.log(`mqtt: [${server.server}] reconnect`));
        }
    });
}

function mqttEnd() {
    config.servers
        .filter((server) => server.client)
        .forEach((server) => {
            server.client.end();
            server.client = undefined;
        });
}

// -----------------------------------------------------------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------------------------------------------------------

module.exports = function (c) {
    config = c;
    return {
        begin: mqttBegin,
        end: mqttEnd,
    };
};

// -----------------------------------------------------------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------------------------------------------------------
