# OpenLifter

> Simple software for running a local powerlifting competition.

#### Software Stack

OpenLifter is a single-page webapp built with React, Redux, and Bootstrap. Help is welcome!

#### Development Setup

Please clone the repo and navigate to that local directory.

A few other items to install or possibly update is yarn(v1.12.3), npm(v6.4.1), and node(v8.12.0). Any current version should be ok but any issues will not be documented here.

Yarn: You can install Yarn from any software package manager or goto this url https://yarnpkg.com/lang/en/docs/install/#debian-stable and select your OS.

NPM: Please goto https://www.npmjs.com/get-npm for more information. If you need muplitple npms please get the node version manager here https://github.com/creationix/nvm 

Node: Run the command ```bash npm install ``` and this will install any necessary packages. If you need to update node then run the ```bash npm install node``` command. 

This project was initialized through `create-react-app`. There is a bunch of implicit project-wide build magic that `create-react-app` manages through dependent scripts. The magic behavior is described in the [Create React App Documentation](https://facebook.github.io/create-react-app/docs/getting-started).

```bash
# Opens an Electron app with hot reload.
make dev-electron

# Opens a browser with hot reload at localhost:3000.
make dev-web

# Runs unit tests.
make test
```

#### Build Setup

```bash
# Packages a release into `dist/`.
make
```

#### OpenLifter

> Simple software for running a local powerlifting competition.

#### Software Stack

OpenLifter is a single-page webapp built with React, Redux, and Bootstrap. Help is welcome!

#### Development Setup

This project was initialized through `create-react-app`. There is a bunch of implicit project-wide build magic that `create-react-app` manages through dependent scripts. The magic behavior is described in the [Create React App Documentation](https://facebook.github.io/create-react-app/docs/getting-started).

```bash
# Opens an Electron app with hot reload.
make dev-electron

# Opens a browser with hot reload at localhost:3000.
make dev-web

# Runs unit tests.
make test
```

#### Build Setup

```bash
# Packages a release into `dist/`.
make
```

#### Translations

To translate text in a component, you will need to import `FormattedMessage` from `react-intl`, and use the component like this:

```
<FormattedMessage id="uniqueId" defaultMessage="English Text" />
```

After defining any number of these components, run `yarn extract:messages`
This command will go through all of the `*.js` files in `src/` and look for `FormattedMessage`.
If found, it will extract the message into `messages.json`

Then, run `yarn manage:translations`.  This script will (if needed) create a json file for each language that is configured, e.g. `es.json`

In each of the language specific json files will be all of the messages from `messages.json`, with the defaultMessage if they were not previously translated.  Find your message id and add the appropriate translation to these language specific files.


To # OpenLifter

> Simple software for running a local powerlifting competition.

#### Software Stack

OpenLifter is a single-page webapp built with React, Redux, and Bootstrap. Help is welcome!

#### Development Setup

This project was initialized through `create-react-app`. There is a bunch of implicit project-wide build magic that `create-react-app` manages through dependent scripts. The magic behavior is described in the [Create React App Documentation](https://facebook.github.io/create-react-app/docs/getting-started).

```bash
# Opens an Electron app with hot reload.
make dev-electron

# Opens a browser with hot reload at localhost:3000.
make dev-web

# Runs unit tests.
make test
```

#### Build Setup

```bash
# Packages a release into `dist/`.
make
```

#### Translations

To translate text in a component, you will need to import `FormattedMessage` from `react-intl`, and use the component like this:

```
<FormattedMessage id="uniqueId" defaultMessage="English Text" />
```

After defining any number of these components, run `yarn extract:messages`
This command will go through all of the `*.js` files in `src/` and look for `FormattedMessage`.
If found, it will extract the message into `messages.json`

Then, run `yarn manage:translations`.  This script will (if needed) create a json file for each language that is configured, e.g. `es.json`

In each of the language specific json files will be all of the messages from `messages.json`, with the defaultMessage if they were not previously translated.  Find your message id and add the appropriate translation to these language specific files.
-intl`, and use the component like this:

```# OpenLifter

> Simple software for running a local powerlifting competition.

#### Software Stack

OpenLifter is a single-page webapp built with React, Redux, and Bootstrap. Help is welcome!

#### Development Setup

This project was initialized through `create-react-app`. There is a bunch of implicit project-wide build magic that `create-react-app` manages through dependent scripts. The magic behavior is described in the [Create React App Documentation](https://facebook.github.io/create-react-app/docs/getting-started).

```bash
# Opens an Electron app with hot reload.
make dev-electron

# Opens a browser with hot reload at localhost:3000.
make dev-web

# Runs unit tests.
make test
```

#### Build Setup

```bash
# Packages a release into `dist/`.
make
```

#### Translations

To translate text in a component, you will need to import `FormattedMessage` from `react-intl`, and use the component like this:

```
<FormattedMessage id="uniqueId" defaultMessage="English Text" />
```

After defining any number of these components, run `yarn extract:messages`
This command will go through all of the `*.js` files in `src/` and look for `FormattedMessage`.
If found, it will extract the message into `messages.json`

Then, run `yarn manage:translations`.  This script will (if needed) create a json file for each language that is configured, e.g. `es.json`

In each of the language specific json files will be all of the messages from `messages.json`, with the defaultMessage if they were not previously translated.  Find your message id and add the appropriate translation to these language specific files.

<FormattedMessage id="uniqueId" defaultMessage="English Text" />
```

After defining any number of these components, run `yarn extract:messages`
This command will go through all of the `*.js` files in `src/` and look for `FormattedMessage`.
If found, it will extract the message into `messages.json`

Then, run `yarn manage:translations`.  This script will (if needed) create a json file for each language that is configured, e.g. `es.json`

In each of the language specific json files will be all of the messages from `messages.json`, with the defaultMessage if they were not previously translated.  Find your message id and add the appropriate translation to these language specific files.
