/**
 * Paste this file into a new standalone project at https://script.google.com/.
 * Run createPlatePlusSurvey and open the two URLs from the execution log.
 */
function createPlatePlusSurvey() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const existingId = properties.getProperty('platePlusSurveyId');
    if (existingId) {
      const existing = FormApp.openById(existingId);
      logSurveyLinks_(existing);
      if (properties.getProperty('platePlusSurveyComplete') !== 'true') {
        throw new Error('The previous run stopped during setup. Review the draft using the edit link.');
      }
      return;
    }

    const survey = PLATE_PLUS_SURVEY;
    const form = FormApp.create(survey.title, false);
    properties.setProperty('platePlusSurveyId', form.getId());
    console.log(`Editing link: ${form.getEditUrl()}`);

    form.setDescription('Estimated completion time: 3–5 minutes.')
      .setCollectEmail(false)
      .setLimitOneResponsePerUser(false)
      .setPublishingSummary(false)
      .setAllowResponseEdits(false)
      .setShowLinkToRespondAgain(false)
      .setShuffleQuestions(false)
      .setConfirmationMessage(survey.confirmation);

    const pages = {};
    const branchingQuestions = {};
    survey.sections.forEach((section, index) => {
      const heading = index === 0 ? form.addSectionHeaderItem() : form.addPageBreakItem();
      heading.setTitle(section.title);
      if (section.description) heading.setHelpText(section.description);
      pages[section.id] = heading;

      for (const question of section.questions) {
        const item = addSurveyQuestion_(form, question);
        if (question.routes) branchingQuestions[question.id] = item;
      }
    });

    // Resolve destinations after every page exists.
    const navigation = FormApp.PageNavigationType;
    for (const section of survey.sections) {
      for (const question of section.questions) {
        if (!question.routes) continue;
        const item = branchingQuestions[question.id];
        item.setChoices(question.routes.map(([label, destination]) => (
          item.createChoice(label, destination === 'submit' ? navigation.SUBMIT : pages[destination])
        )));
        const savedChoices = item.getChoices();
        if (savedChoices.length !== question.routes.length) {
          throw new Error(`Missing choices for ${question.title}`);
        }
        savedChoices.forEach((choice, index) => {
          const [label, destination] = question.routes[index];
          const validRoute = destination === 'submit'
            ? choice.getPageNavigationType() === navigation.SUBMIT
            : choice.getPageNavigationType() === navigation.GO_TO_PAGE &&
              choice.getGotoPage().getId() === pages[destination].getId();
          if (choice.getValue() !== label || !validRoute) {
            throw new Error(`Could not verify branching for ${question.title}`);
          }
        });
      }
    }

    if (form.collectsEmail() || form.hasLimitOneResponsePerUser() || form.isPublishingSummary() ||
        form.getConfirmationMessage() !== survey.confirmation) {
      throw new Error('Could not verify the response settings and confirmation message.');
    }

    if (form.supportsAdvancedResponderPermissions()) {
      form.setPublished(true);
    } else {
      form.setAcceptingResponses(true);
    }
    if (!form.isAcceptingResponses()) throw new Error('The form is not accepting responses.');

    properties.setProperty('platePlusSurveyComplete', 'true');
    logSurveyLinks_(form);
  } finally {
    lock.releaseLock();
  }
}

function addSurveyQuestion_(form, question) {
  let item;
  switch (question.type) {
    case 'multiple choice':
      item = form.addMultipleChoiceItem();
      if (question.options) item.setChoiceValues(question.options);
      break;
    case 'checkboxes':
      item = form.addCheckboxItem().setChoiceValues(question.options);
      break;
    case 'linear scale':
      item = form.addScaleItem().setBounds(1, 5).setLabels(...question.labels);
      break;
    case 'paragraph':
      item = form.addParagraphTextItem().setHelpText(question.help);
      break;
    default:
      throw new Error(`Unsupported question type: ${question.type}`);
  }
  return item.setTitle(question.title).setRequired(question.required);
}

function logSurveyLinks_(form) {
  console.log(`Editing link: ${form.getEditUrl()}`);
  console.log(`Respondent link: ${form.getPublishedUrl()}`);
  console.log('Check Responder view under General access. Choose Anyone with the link if access is restricted.');
}

const PLATE_PLUS_SURVEY = {
  "title": "PlatePlus Smart Toll System – User Feedback Survey",
  "confirmation": "Thank you for participating in the PlatePlus Smart Toll System survey. Your response will help evaluate the potential usefulness and acceptance of the proposed system. Responses will be used for academic purposes as part of the PlatePlus capstone project.",
  "sections": [
    {
      "id": "consent",
      "title": "Participant Information & Consent",
      "description": "You are invited to participate in a survey for PlatePlus, a Diploma in Computer Science capstone project.\n\nThe purpose of this survey is to understand public opinions regarding the potential usefulness, acceptance, fairness, and practicality of a proposed smart toll-management system.\n\nParticipation is completely voluntary. You may choose not to participate or stop completing the survey at any time before submitting your response.\n\nThe survey does not require your name, phone number, vehicle registration number, account details, or other personally identifying information. Please do not include sensitive personal information in any written response.\n\nResponses will be used only for academic purposes, including analysis in the PlatePlus final project report and presentation. Results may be presented in aggregated form, such as percentages, charts, and summarized comments.\n\nPlatePlus is currently an academic prototype. It does not perform real toll payments, access government vehicle databases, issue fines, or connect to live toll-road infrastructure.\n\nBy selecting “I agree” below and continuing with the survey, you confirm that you have read the information above and voluntarily consent to your responses being collected and used for this academic project.",
      "questions": [
        {
          "id": "consent",
          "title": "Do you consent to participate in this survey and allow your responses to be used for academic analysis related to the PlatePlus project?",
          "type": "multiple choice",
          "required": true,
          "routes": [
            [
              "I agree and wish to continue",
              "experience"
            ],
            [
              "I do not agree",
              "submit"
            ]
          ]
        }
      ]
    },
    {
      "id": "experience",
      "title": "Toll Road Experience",
      "description": "These questions help us understand respondents’ existing experience with Malaysian toll roads and electronic toll-payment systems.",
      "questions": [
        {
          "title": "How often do you use Malaysian toll roads?",
          "type": "multiple choice",
          "required": true,
          "options": [
            "Daily",
            "Several times a week",
            "Several times a month",
            "Rarely",
            "Never"
          ]
        },
        {
          "title": "Which toll payment methods have you used?",
          "type": "checkboxes",
          "required": true,
          "options": [
            "Touch ‘n Go card",
            "RFID",
            "SmartTAG",
            "Other",
            "I do not regularly use toll roads"
          ]
        },
        {
          "title": "Have you experienced problems when using toll roads or toll-payment systems?",
          "type": "multiple choice",
          "required": true,
          "id": "experiencedProblems",
          "routes": [
            [
              "Yes",
              "problems"
            ],
            [
              "No",
              "features"
            ]
          ]
        }
      ]
    },
    {
      "id": "problems",
      "title": "Toll Road Problems",
      "questions": [
        {
          "title": "What problems have you experienced?",
          "type": "checkboxes",
          "required": false,
          "options": [
            "RFID/tag not detected",
            "Insufficient balance",
            "Long queues",
            "Traffic congestion",
            "Payment issue",
            "Incorrect charge",
            "Other",
            "None"
          ]
        }
      ]
    },
    {
      "id": "features",
      "title": "PlatePlus Features",
      "description": "PlatePlus proposes using a vehicle’s registration plate as an identifier. A camera detects and reads the plate, links it to a registered account, and processes a toll payment. The proposed system can also adjust toll prices based on congestion levels.",
      "questions": [
        {
          "title": "How useful would automatic license plate recognition be as an alternative to relying only on RFID tags?",
          "type": "linear scale",
          "required": true,
          "labels": [
            "Not useful",
            "Very useful"
          ]
        },
        {
          "title": "How convenient do you think automatic toll payment using license plate recognition would be?",
          "type": "linear scale",
          "required": true,
          "labels": [
            "Very inconvenient",
            "Very convenient"
          ]
        },
        {
          "title": "How useful do you think adjusting toll prices based on current traffic congestion would be for managing traffic?",
          "type": "linear scale",
          "required": true,
          "labels": [
            "Not useful",
            "Very useful"
          ]
        },
        {
          "title": "How fair do you think congestion-based toll pricing would be if the pricing rules were clearly explained to road users?",
          "type": "linear scale",
          "required": true,
          "labels": [
            "Very unfair",
            "Very fair"
          ]
        },
        {
          "title": "How useful would it be for the system to distinguish between Malaysian and foreign-registered vehicles?",
          "type": "linear scale",
          "required": true,
          "labels": [
            "Not useful",
            "Very useful"
          ]
        }
      ]
    },
    {
      "id": "situations",
      "title": "Real-World Situations",
      "description": "The following questions describe possible real-world operational policies. These features are not currently implemented in the PlatePlus prototype.",
      "questions": [
        {
          "title": "If a vehicle’s linked eWallet does not have enough balance to pay the toll, which approach would you prefer?",
          "type": "multiple choice",
          "required": true,
          "options": [
            "Allow the vehicle to pass and notify the user to pay later",
            "Prevent the vehicle from passing",
            "Automatically deduct the amount once sufficient balance is available",
            "Unsure",
            "Other"
          ]
        },
        {
          "title": "If users were allowed to settle an outstanding toll after passing through, do you think a 7-day payment period would be reasonable?",
          "type": "multiple choice",
          "required": true,
          "options": [
            "Yes",
            "No",
            "Unsure"
          ]
        },
        {
          "title": "If congestion is caused by an accident rather than normal peak-hour traffic, should the toll operator be able to manually reduce the toll price?",
          "type": "multiple choice",
          "required": true,
          "options": [
            "Yes",
            "No",
            "Unsure"
          ]
        }
      ]
    },
    {
      "id": "acceptance",
      "title": "Acceptance and Concerns",
      "questions": [
        {
          "title": "What would be your main concerns about a system like PlatePlus?",
          "type": "checkboxes",
          "required": true,
          "options": [
            "Privacy",
            "License plate recognition accuracy",
            "Incorrect toll charges",
            "Dynamic toll prices becoming too expensive",
            "Security of vehicle/account information",
            "Reliability of the system",
            "Foreign vehicles being classified incorrectly",
            "I have no major concerns",
            "Other"
          ]
        },
        {
          "title": "How comfortable would you be with cameras reading your vehicle registration plate for toll-payment purposes?",
          "type": "linear scale",
          "required": true,
          "labels": [
            "Very uncomfortable",
            "Very comfortable"
          ]
        },
        {
          "title": "Overall, how useful do you think PlatePlus would be if implemented on Malaysian toll roads?",
          "type": "linear scale",
          "required": true,
          "labels": [
            "Not useful at all",
            "Very useful"
          ]
        },
        {
          "title": "Would you support the implementation of a system similar to PlatePlus if it was proven to be accurate, secure, and reliable?",
          "type": "multiple choice",
          "required": true,
          "options": [
            "Yes",
            "Maybe",
            "No"
          ]
        },
        {
          "title": "Which PlatePlus feature do you think would be the most useful?",
          "type": "multiple choice",
          "required": true,
          "options": [
            "Automatic license plate recognition",
            "Automatic toll payment",
            "Congestion-based dynamic pricing",
            "Foreign vehicle identification",
            "Centralised toll monitoring",
            "Insufficient-balance notification/payment period",
            "Other"
          ]
        },
        {
          "title": "Do you have any suggestions, concerns, or improvements for PlatePlus?",
          "type": "paragraph",
          "required": false,
          "help": "Please do not include personal or sensitive information in your response."
        }
      ]
    }
  ]
};
