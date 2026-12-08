import ProfileController from './ProfileController'
import AccountClosureController from './AccountClosureController'
import PersonalDataController from './PersonalDataController'
import SecurityController from './SecurityController'

const Settings = {
    ProfileController: Object.assign(ProfileController, ProfileController),
    AccountClosureController: Object.assign(AccountClosureController, AccountClosureController),
    PersonalDataController: Object.assign(PersonalDataController, PersonalDataController),
    SecurityController: Object.assign(SecurityController, SecurityController),
}

export default Settings