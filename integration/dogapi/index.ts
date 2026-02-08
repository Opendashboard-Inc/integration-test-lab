// integration/dogapi/index.ts

import {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {listBreeds} from './actions/listBreeds';
import {listFacts} from './actions/listFacts';
import {listGroups} from './actions/listGroups';
import {getGroupDetails} from "./actions/getGroupDetails";

const DogAPIIntegration: IntegrationDefinition = {
    name: "dogapi",
    displayName: 'Dog API by kinduff',
    icon: 'https://opendashboard.app/assets/integrations/dogapi.svg',
    description: 'Providing Dog Data since 2016 - a82de6a',
    actions: {
        listBreeds,
        listFacts,
        listGroups,
        getGroupDetails
    },
    triggers: {}
};

export default DogAPIIntegration;
